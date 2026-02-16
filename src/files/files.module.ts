import { Module } from '@nestjs/common';
import { FilesService } from './files.service';
import { FilesController } from './files.controller'; // Ensure this exists if you have one
import { ConfigModule } from '@nestjs/config';

@Module({
    imports: [ConfigModule],
    controllers: [FilesController],
    providers: [FilesService],
    exports: [FilesService],
})
export class FilesModule { }
