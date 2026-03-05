import amqp from "amqplib";

const RABBIT_URL = "amqp://admin:vignesh@localhost:5672";
const EXCHANGE = "cdp.events";

const conn = await amqp.connect(RABBIT_URL);
const ch = await conn.createChannel();

// 1️⃣ Create a queue
const { queue } = await ch.assertQueue("cdp.debug", {
  durable: false
});

// 2️⃣ Bind queue to exchange
// cdp.# means "all CDP events"
await ch.bindQueue(queue, EXCHANGE, "cdp.#");

console.log("[consumer] Waiting for messages...");

// 3️⃣ Consume
ch.consume(queue, msg => {
  const data = JSON.parse(msg.content.toString());
  console.log(data);
  ch.ack(msg);
});
