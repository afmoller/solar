import { Observable } from 'rxjs';
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { EnergySaleCompensationentry } from '../models/energysalecompensationentry';

@Injectable({
  providedIn: 'root'
})

export class EnergySaleCompensationService {

  private http = inject(HttpClient);

  private readonly energySaleCompensationsUrl: string;
  private readonly energySaleCompensationsBaseUrl: string;

  constructor() {
    this.energySaleCompensationsBaseUrl = environment.backendApiHost + '/api/v1';
    this.energySaleCompensationsUrl = this.energySaleCompensationsBaseUrl + '/energy-sale-compensations';
  }

  public getAll(): Observable<EnergySaleCompensationentry[]> {
    return this.http.get<EnergySaleCompensationentry[]>(this.energySaleCompensationsUrl);
  }

  public create(newEntry: EnergySaleCompensationentry): Observable<Object> {
    return this.http.post(this.energySaleCompensationsUrl, newEntry);
  }

  public update(existingEntry: EnergySaleCompensationentry): Observable<Object> {
    return this.http.put(this.energySaleCompensationsUrl, existingEntry);
  }

  public delete(id: number): Observable<Object>  {
    return this.http.delete(this.energySaleCompensationsUrl + '/' + id);
  }

  public get(id: number): Observable<EnergySaleCompensationentry> {
    return this.http.get<EnergySaleCompensationentry>(this.energySaleCompensationsUrl + '/' + id)
  }
}
