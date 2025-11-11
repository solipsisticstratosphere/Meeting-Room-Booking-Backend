import { IsDateString } from 'class-validator';

export class AvailableRoomsDto {
  @IsDateString()
  start_time: string;

  @IsDateString()
  end_time: string;
}
