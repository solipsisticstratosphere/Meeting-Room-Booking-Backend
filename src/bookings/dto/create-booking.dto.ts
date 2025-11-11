import { IsNumber, IsDateString } from 'class-validator';

export class CreateBookingDto {
  @IsNumber()
  room_id: number;

  @IsNumber()
  user_id: number;

  @IsDateString()
  start_time: string;

  @IsDateString()
  end_time: string;
}
