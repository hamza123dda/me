import {randomBytes} from 'node:crypto'
import {Secret} from 'otpauth'
for(const name of ['VAULT_KEY','CRON_SECRET']) console.log(name+'='+randomBytes(32).toString('hex'))
console.log('TOTP_SECRET='+new Secret({size:20}).base32)
