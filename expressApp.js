import express from "express";

const app = express();
const PORT = 4500;

app.use((req, res, next) => {
  console.log(${req.method} ${req.url});
  next();
});

app.use(express.json());

let rooms = [
  { id: 1, name: "Cozy Standard", type: "Standard", view: "City View", pricePerNight: 2500, roomsLeft: 6 },
  { id: 2, name: "Royal Deluxe", type: "Deluxe", view: "Sea View", pricePerNight: 4500, roomsLeft: 0 },
  { id: 3, name: "Garden Standard", type: "Standard", view: "Garden View", pricePerNight: 2800, roomsLeft: 4 },
];

app.get("/", (req, res) => {
  res.status(200).send("<h1>Welcome to Grand Horizon Hotel</h1>");
});

app.get("/facilities", (req, res) => {
  res.status(200).send(`
    <h1>Grand Horizon Hotel</h1>
    <p>Check-in: 12:00 PM | Check-out: 11:00 AM</p>
    <ul>
      <li>Free Wi-Fi</li>
      <li>24x7 Front Desk</li>
      <li>Complimentary Breakfast</li>
    </ul>
  `);
});

app.get("/rooms", (req, res) => {
  res.status(200).json(rooms);
});

app.get("/rooms/available", (req, res) => {
  res.status(200).json(rooms.filter((r) => r.roomsLeft > 0));
});

app.get("/rooms/:id", (req, res) => {
  const room = rooms.find((r) => r.id === Number(req.params.id));
  if (!room) return res.status(404).json({ message: "Room not found" });
  res.status(200).json(room);
});

app.post("/rooms", (req, res) => {
  const { id, name, type, view, pricePerNight, roomsLeft } = req.body ?? {};
  if (
    id === undefined ||
    !name ||
    !type ||
    !view ||
    typeof pricePerNight !== "number" ||
    pricePerNight <= 0 ||
    typeof roomsLeft !== "number"
  ) {
    return res.status(400).json({ message: "Invalid or missing room fields" });
  }
  if (rooms.some((r) => r.id === id)) {
    return res.status(409).json({ message: "Room id already exists" });
  }
  const room = { id, name, type, view, pricePerNight, roomsLeft };
  rooms.push(room);
  res.status(201).json({ message: "Room added successfully", room });
});

app.put("/rooms/:id", (req, res) => {
  const index = rooms.findIndex((r) => r.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: "Room not found" });

  const { name, type, view, pricePerNight, roomsLeft } = req.body ?? {};
  rooms[index] = {
    ...rooms[index],
    ...(name !== undefined && { name }),
    ...(type !== undefined && { type }),
    ...(view !== undefined && { view }),
    ...(pricePerNight !== undefined && { pricePerNight }),
    ...(roomsLeft !== undefined && { roomsLeft }),
    id: rooms[index].id,
  };
  res.status(200).json({ message: "Room updated successfully", room: rooms[index] });
});

app.delete("/rooms/:id", (req, res) => {
  const index = rooms.findIndex((r) => r.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: "Room not found" });

  const [deleted] = rooms.splice(index, 1);
  res.status(200).json({ message: "Room deleted successfully", room: deleted });
});

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ message: "Invalid JSON in request body" });
  }
  res.status(500).json({ message: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(Express Server running at http://localhost:${PORT});
});