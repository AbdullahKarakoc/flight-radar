import { Kafka } from "kafkajs";
import type { EachMessagePayload } from "kafkajs";
import { MongoClient, Db, Collection } from "mongodb";
import { addArea, updateArea, deleteArea, checkTrack } from "./utils/areaManager.js";

interface TrackDoc {
  _id: string;
  latitude: number;
  longitude: number;
}

const kafka = new Kafka({
  clientId: "geometry-service",
  brokers: ["localhost:9092"],
});

const consumerTracks = kafka.consumer({ groupId: "geometry-tracks-group" });
const consumerAreas = kafka.consumer({ groupId: "geometry-areas-group" });
const producer = kafka.producer();

const TRACK_TOPICS = ["NEW_TRACK", "RADAR_UPDATED_TRACK", "IFF_UPDATED_TRACK"] as const;
const AREAS_TOPIC = "AREAS_EVENTS";

const MONGO_URI = "mongodb://localhost:27017";
const MONGO_DB = "radar_db";

let db: Db;
let tracksCollection: Collection<TrackDoc>;

async function connectMongo() {
  const client = new MongoClient(MONGO_URI);
  await client.connect();
  db = client.db(MONGO_DB);
  tracksCollection = db.collection<TrackDoc>("tracks");
  console.log("MongoDB'ye bağlandı:", MONGO_DB);
}

export async function runKafka() {
  await connectMongo();
  await producer.connect();

  // --- Areas consumer ---
  await consumerAreas.connect();
  await consumerAreas.subscribe({ topics: [AREAS_TOPIC], fromBeginning: false });

  await consumerAreas.run({
  eachMessage: async ({ message }) => {
    if (!message.value) return;
    try {
      let event: any = JSON.parse(message.value.toString());

      // Çifte JSON parse durumu
      if (typeof event === "string") {
        event = JSON.parse(event);
      }

      console.log("[AREAS EVENT RAW]", message.value.toString());
      console.log("[AREAS EVENT PARSED]", event);

      switch (event.type) {
        case "AREA_CREATE": {
          console.log(`[DEBUG] AREA_CREATE alındı: ${event.payload.id}`);
          const normalized = addArea(event.payload.id, event.payload.geometry);
          if (!normalized) {
            console.warn(`[WARN] normalizeGeometry() null döndü: ${event.payload.id}`);
          }
          break;
        }
        case "AREA_UPDATE":
          console.log(`[DEBUG] AREA_UPDATE alındı: ${event.payload.id}`);
          updateArea(event.payload.id, event.payload.geometry);
          break;
        case "AREA_DELETE":
          console.log(`[DEBUG] AREA_DELETE alındı: ${event.payload.id}`);
          deleteArea(event.payload.id);
          break;
        default:
          console.warn("[WARN] Bilinmeyen event type:", event.type);
      }
    } catch (err) {
      console.error("Areas event parse hatası:", err);
    }
  }
});


  // --- Tracks consumer ---
  await consumerTracks.connect();
  await consumerTracks.subscribe({ topics: [...TRACK_TOPICS], fromBeginning: false });

  const trackIds = new Set<string>();

  await consumerTracks.run({
    eachMessage: async ({ message }: EachMessagePayload) => {
      if (!message.value) return;
      const trackId = message.value.toString().replace(/"/g, "").trim();
      if (trackId) trackIds.add(trackId);
    },
  });

  // Her saniyede batch kontrol
setInterval(async () => {
  if (trackIds.size === 0) return;

  const ids = Array.from(trackIds);
  trackIds.clear();

  const tracks = await tracksCollection
    .find({ _id: { $in: ids } })
    .project({ _id: 1, latitude: 1, longitude: 1 })
    .toArray();

  const alarmList = [];

  for (const track of tracks) {
    const insideAreas = checkTrack({
      id: track._id,
      latitude: track.latitude,
      longitude: track.longitude,
    });

    for (const areaId of insideAreas) {
      alarmList.push({ type: "ALARM", payload: { areaId, track } });
    }
  }

  //  Snapshot olarak gönder
  if (alarmList.length > 0) {
    await producer.send({
      topic: "NEW_ALARM",
      messages: [{ value: JSON.stringify(alarmList) }],
    });
  } else {
    // Boş snapshot da gönderilebilir
    await producer.send({
      topic: "NEW_ALARM",
      messages: [{ value: JSON.stringify([]) }],
    });
  }
}, 1000);


}
