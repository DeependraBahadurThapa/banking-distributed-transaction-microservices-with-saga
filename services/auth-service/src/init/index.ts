import { connectKafka } from '../events/kafka.js';

export default async () => {
  await connectKafka();
};
