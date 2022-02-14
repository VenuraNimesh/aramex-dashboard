import { TestBed } from '@angular/core/testing';

import { RiderOrdersService } from './rider-orders.service';

describe('RiderOrdersService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: RiderOrdersService = TestBed.get(RiderOrdersService);
    expect(service).toBeTruthy();
  });
});
