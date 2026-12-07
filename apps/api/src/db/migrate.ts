import { execSync } from 'child_process';
import { config } from '../config';

console.log('Running database migrations...');

try {
  execSync(`psql "${config.databaseUrl}" -f src/db/schema.sql`, {
    stdio: 'inherit',
  });
  console.log('Migrations applied successfully.');
} catch (err) {
  console.error('Migration failed:', err);
  process.exit(1);
}
