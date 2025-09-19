import { runKafka } from "./kafka.js";

async function start() {
  console.log("Geometry Service başlatılıyor...");
  await runKafka();
}

start();
