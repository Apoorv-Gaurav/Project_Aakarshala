import { buildConfig } from 'payload';
import dns from 'node:dns';
dns.setDefaultResultOrder('ipv4first');
import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { Projects } from './collections/Projects';
import sharp from 'sharp';

import { Consultations } from './collections/Consultations';

const databaseUri = process.env.DATABASE_URI?.replace(
  /([?&]sslmode=)require(?=(&|$))/i,
  '$1verify-full',
);

export default buildConfig({
  sharp,
  admin: {
    user: 'users',
  },
  collections: [
    Projects,
    Consultations,
    {
      slug: 'users',
      auth: true,
      admin: {
        useAsTitle: 'email',
      },
      fields: [],
    }
  ],
  editor: lexicalEditor({}),
  db: postgresAdapter({
    pool: {
      connectionString: databaseUri || '',
    },
  }),
  secret: process.env.PAYLOAD_SECRET || '',
});
