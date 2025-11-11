import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from './entities/user.entity';
import { BookingsService } from '../bookings/bookings.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private bookingsService: BookingsService,
  ) {}

  async findOne(id: number): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async getUserBookings(userId: number, currentUser: User) {
    const isAdmin = currentUser.role === UserRole.ADMIN;
    const isOwner = currentUser.id === userId;

    if (!isAdmin && !isOwner) {
      throw new ForbiddenException('You can only view your own bookings');
    }

    await this.findOne(userId);

    return this.bookingsService.findUserBookings(userId);
  }
}
