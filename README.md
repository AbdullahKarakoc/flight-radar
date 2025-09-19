# 🛡️ Radar Alarm Microservice System

This project is a real-time radar alarm system built on a microservice architecture. It processes incoming track data from radar and IFF sources, checks whether tracks enter predefined geographic areas, and generates alarms accordingly. Designed within the scope of defense technologies, the system enables area-based monitoring and alerting.

⚠️ **Note**: Currently, when starting with `docker-compose up --build`, not all services are working as expected. Additional configuration or manual startup may be required for some microservices.

---

## 📊 System Diagram
![System Diagram](documents/şema.png)

## 📦 Microservices

The system consists of five independent services:

- **gateway-service**: Listens to Kafka alarm events and forwards them to the frontend via WebSocket.  
- **geometry-service**: Fetches track coordinates from MongoDB, checks area containment, and produces alarms.  
- **radar-service**: Publishes radar-originated track IDs to Kafka.  
- **iff-service**: Publishes IFF-originated track IDs to Kafka.  
- **map-service**: React-based frontend that displays tracks and alarms on a map.  

---

## 🧰 Technologies Used

| Layer               | Technologies                      |
|---------------------|-----------------------------------|
| Backend             | Java, Spring Boot                 |
| Database            | MongoDB                           |
| Messaging           | Apache Kafka                      |
| Real-Time Transport | WebSocket                         |
| Frontend            | React.js, Leaflet.js              |
| Architecture        | Microservices, Event-Driven Design|

---

## 📊 Map Ui
![Map](documents/map_ui.png)

## 🚀 Getting Started

### 1. Start Required Services

Run the following command to build and start all services:

```bash
docker-compose up --build
```

⚠️ **Important**: Some services may not run properly with Docker Compose as currently configured. You may need to start them manually or adjust the configuration.

This command attempts to launch:

- Zookeeper  
- Kafka  
- MongoDB  
- gateway-service  
- geometry-service  
- radar-service  
- iff-service  
- map-service  

---

### 2. Insert Track Data

Add sample track data to MongoDB:

```js
db.tracks.insertOne({
  _id: "track123",
  latitude: 39.92,
  longitude: 32.85
})
```

---

### 3. Define Area

Publish an area definition to the **AREAS_EVENTS** Kafka topic:

```json
{
  "type": "AREA_CREATE",
  "payload": {
    "id": "area-1",
    "geometry": {
      "type": "Polygon",
      "coordinates": [
        [
          [32.84, 39.91],
          [32.86, 39.91],
          [32.86, 39.93],
          [32.84, 39.93],
          [32.84, 39.91]
        ]
      ]
    }
  }
}
```

---

### 4. Send Track IDs

Send track IDs to the **NEW_TRACK** Kafka topic:

```bash
echo '"track123"' | kafka-console-producer --broker-list localhost:9092 --topic NEW_TRACK
```

---

### 5. View Alarms

Once a track enters a defined area, an alarm will be generated and displayed on the map interface.  
If the track exits the area, the alarm will be automatically removed.

---

## 📂 Project Structure

```
.
├── gateway-service/
├── geometry-service/
├── radar-service/
├── iff-service/
├── map-service/
└── docker-compose.yml
```

---

## 👨‍💻 Developer

This project was developed during the **HİT Summer Internship** at **HAVELSAN**.  
- **Team**: Command & Control and Defense Technologies GMY – BARIŞ KARTALI  
- **Software Team Mentor**: Furkan Kadir Sazan  
- **Intern Developer**: Abdullah Karakoç

---
