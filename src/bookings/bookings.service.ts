import {
  Injectable,
  ConflictException,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { Booking } from './entities/booking.entity';
import { CreateBookingDto } from './dto/create-booking.dto';
import { User, UserRole } from '../users/entities/user.entity';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
  ) {}

  async create(createBookingDto: CreateBookingDto): Promise<Booking> {
    const { room_id, user_id, start_time, end_time } = createBookingDto;

    const startTime = new Date(start_time);
    const endTime = new Date(end_time);

    if (startTime >= endTime) {
      throw new BadRequestException('Start time must be before end time');
    }

    if (startTime < new Date()) {
      throw new BadRequestException('Cannot book in the past');
    }

    const conflictingBooking = await this.bookingRepository
      .createQueryBuilder('booking')
      .where('booking.roomId = :roomId', { roomId: room_id })
      .andWhere('booking.startTime < :endTime', { endTime })
      .andWhere('booking.endTime > :startTime', { startTime })
      .getOne();

    if (conflictingBooking) {
      throw new ConflictException('Room is already booked for this time slot');
    }

    const booking = this.bookingRepository.create({
      roomId: room_id,
      userId: user_id,
      startTime,
      endTime,
    });

    return this.bookingRepository.save(booking);
  }

  async findAll(): Promise<Booking[]> {
    return this.bookingRepository.find({
      relations: ['room', 'user'],
    });
  }

  async findUserBookings(userId: number): Promise<Booking[]> {
    const now = new Date();
    return this.bookingRepository.find({
      where: {
        userId,
        startTime: MoreThan(now),
      },
      relations: ['room', 'user'],
      order: {
        startTime: 'ASC',
      },
    });
  }

  async remove(id: number, user: User): Promise<void> {
    const booking = await this.bookingRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    const isAdmin = user.role === UserRole.ADMIN;
    const isOwner = booking.userId === user.id;
    const isFutureBooking = new Date(booking.startTime) > new Date();

    if (!isAdmin) {
      if (!isOwner) {
        throw new ForbiddenException('You can only delete your own bookings');
      }
      if (!isFutureBooking) {
        throw new ForbiddenException('You can only delete future bookings');
      }
    }

    await this.bookingRepository.remove(booking);
  }
}
