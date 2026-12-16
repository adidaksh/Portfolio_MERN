import { Project } from './models.js';

export async function seed() {
  if (await Project.countDocuments()) return;
  await Project.insertMany([
    { order: 1, title: 'E-commerce store (sample)', summary: 'Cart, payments aur admin panel wala online store.',
      problem: 'Dukaan ke orders phone aur register se manage hote the.', work: 'Product catalog, cart, checkout aur order tracking banaya.',
      challenge: 'Ek hi item do log saath kharidte to stock galat hota. Atomic update se theek kiya.',
      tech: ['React', 'Node.js', 'MongoDB'], flow: ['React UI', 'Express API', 'Payment gateway', 'MongoDB'] },
    { order: 2, title: 'Chat app (sample)', summary: 'Real-time messaging, online status ke saath.',
      problem: 'Team ko halka aur private chat tool chahiye tha.', work: 'Socket based messaging aur login banaya.',
      challenge: 'Network tootne par messages kho jaate the. Retry queue lagayi.',
      tech: ['React', 'Socket.io', 'Express'], flow: ['Browser', 'Socket server', 'Message queue', 'MongoDB'] },
    { order: 3, title: 'Analytics dashboard (sample)', summary: 'Sales ke live charts aur reports.',
      problem: 'Reports haath se Excel mein banti thi.', work: 'Charts, filters aur export banaya.',
      challenge: 'Bade data par page slow tha. Aggregation aur index se tez kiya.',
      tech: ['React', 'Node.js', 'MongoDB'], flow: ['Sales data', 'Aggregation', 'API', 'Charts'] }
  ]);
}
