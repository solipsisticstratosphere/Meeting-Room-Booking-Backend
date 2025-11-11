import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not, LessThan, MoreThan } from 'typeorm';
import { Room } from './entities/room.entity';
import { Booking } from '../bookings/entities/booking.entity';
import { CreateRoomDto } from './dto/create-room.dto';

@Injectable()
export class RoomsService {
  constructor(
    @InjectRepository(Room)
    private roomRepository: Repository<Room>,
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
  ) {}

  async create(createRoomDto: CreateRoomDto): Promise<Room> {
    const room = this.roomRepository.create(createRoomDto);
    return this.roomRepository.save(room);
  }

  async findAvailable(startTime: Date, endTime: Date): Promise<Room[]> {
    const allRooms = await this.roomRepository.find();

    const bookedRooms = await this.bookingRepository
      .createQueryBuilder('booking')
      .where('booking.startTime < :endTime', { endTime })
      .andWhere('booking.endTime > :startTime', { startTime })
      .select('booking.roomId')
      .getMany();

    const bookedRoomIds = bookedRooms.map((booking) => booking.roomId);

    return allRooms.filter((room) => !bookedRoomIds.includes(room.id));
  }

  async findAll(): Promise<Room[]> {
    return this.roomRepository.find();
  }

  async findOne(id: number): Promise<Room> {
    return this.roomRepository.findOne({ where: { id } });
  }
}
