import { Observable } from 'rxjs';
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { YearOverYearEntry } from '../models/yearoveryearentry';

@Injectable({
  providedIn: 'root'
})
export class YearOverYearEntryService {

  private http = inject(HttpClient);

  private readonly yearoveryearUrl: string;

  constructor() {
    this.yearoveryearUrl = environment.backendApiHost + '/api/v1/getAggregatedMonthValues';
  }

  public findAll(valueType: string): Observable<YearOverYearEntry> {
    return this.http.get<YearOverYearEntry>(this.yearoveryearUrl + '?valueType=' + valueType);
  }
}
