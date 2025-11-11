import { Controller, Get, Post, Body, UseGuards, Query } from '@nestjs/common';
import { RoomsService } from './rooms.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { AvailableRoomsDto } from './dto/available-rooms.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('rooms')
@UseGuards(JwtAuthGuard)
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  create(@Body() createRoomDto: CreateRoomDto) {
    return this.roomsService.create(createRoomDto);
  }

  @Get('available')
  findAvailable(@Query() query: AvailableRoomsDto) {
    const startTime = new Date(query.start_time);
    const endTime = new Date(query.end_time);
    return this.roomsService.findAvailable(startTime, endTime);
  }

  @Get()
  findAll() {
    return this.roomsService.findAll();
  }
}
