import { Global, Module } from '@nestjs/common';
import { CryptoService } from './crypto.service';
import { RevalidateService } from './revalidate.service';

@Global()
@Module({
  providers: [CryptoService, RevalidateService],
  exports: [CryptoService, RevalidateService],
})
export class CommonModule {}
