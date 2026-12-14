import readline from 'node:readline';
import { hashPassword } from './auth.mjs';

const argPassword = process.argv[2];

function printResult(password) {
  const hash = hashPassword(password);
  console.log('\nGenerated scrypt password hash (copy this to ADMIN_PASSWORD_HASH):\n');
  console.log(hash);
  console.log('');
}

if (argPassword) {
  printResult(argPassword);
} else {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  rl.question('Enter password (min 8 characters): ', (answer) => {
    rl.close();
    try {
      printResult(answer);
    } catch (err) {
      console.error('Error:', err.message);
      process.exit(1);
    }
  });
}
