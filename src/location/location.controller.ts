import { Controller, Post, Body } from '@nestjs/common';
import { LocationService } from './location.service';

class GetLocationDto {
  url: string;
}

@Controller('location')
export class LocationController {
  constructor(private readonly locationService: LocationService) {}

  @Post()
  getLocations(@Body() getLocationDto: GetLocationDto) {
    return this.locationService.getLocationsFromUrl(getLocationDto.url);
  }
}
