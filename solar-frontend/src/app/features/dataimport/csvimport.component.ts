import { Subscription, finalize } from 'rxjs';
import { Component, Input, inject, signal, WritableSignal} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { environment } from 'environments/environment';
import { HttpClient, HttpEventType } from '@angular/common/http';
import { MatFormFieldModule } from '@angular/material/form-field';
import { CsvImportResult } from '/app/core/models/csvimportresult';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { SummaryPerDayEntryService } from '/app/core/services/summary-per-day-entry.service';

interface Year {
  value: number;
  viewValue: string;
}

interface Month {
  value: number;
  viewValue: string;
}

@Component({
    selector: 'app-csvimport',
    templateUrl: './csvimport.component.html',
    styleUrls: ['./csvimport.component.scss'],
    imports: [
        MatIconModule,
        MatButtonModule,
        MatSelectModule,
        MatFormFieldModule,
        ReactiveFormsModule,
        MatProgressBarModule
    ]
})

export class CsvImportComponent  {

  private http = inject(HttpClient);
  private summaryPerDayEntryService = inject(SummaryPerDayEntryService);

  years: Year[] = [
    {value: 2024, viewValue: '2024'},
    {value: 2025, viewValue: '2025'},
    {value: 2026, viewValue: '2026'},
    {value: 2027, viewValue: '2027'}
  ];

  months: Month[] = [
    {value: 1, viewValue: 'Jan'},
    {value: 2, viewValue: 'Feb'},
    {value: 3, viewValue: 'Mar'},
    {value: 4, viewValue: 'Apr'},
    {value: 5, viewValue: 'May'},
    {value: 6, viewValue: 'Jun'},
    {value: 7, viewValue: 'Jul'},
    {value: 8, viewValue: 'Aug'},
    {value: 9, viewValue: 'Sep'},
    {value: 10, viewValue: 'Oct'},
    {value: 11, viewValue: 'Nov'},
    {value: 12, viewValue: 'Dec'},
  ];

  private baseUrl: string = environment.backendApiHost;

  @Input()
  requiredFileType:string;

  fileName : WritableSignal<string> = signal<string>('');
  uploadProgress: WritableSignal<number>  = signal<number>(0);
  aggregationResult : WritableSignal<number | null> = signal<number | null>(null);

  selectedYear?: number;
  selectedMonth?: number;

  uploadSub: Subscription = new Subscription;
  csvImportResult : WritableSignal<CsvImportResult | null>= signal<CsvImportResult | null>(null);

  constructor() {
    this.requiredFileType = 'text/csv';
  }

  onFileSelected(event: any) {
    const file:File = event.target.files[0];

    if (file) {
      this.fileName.set(file.name);
      const fileToUpload = new FormData();

      fileToUpload.append('csvFile', new Blob([file], { type: 'multipart/form-data;' }), file.name);

      const upload$ = this.http
      .post<CsvImportResult>(this.baseUrl + "/api/v1/importCsvFileToDatabase", fileToUpload,
          {
            reportUploadProgress: true,
            observe: 'events'
          }
        )
      .pipe(finalize(() => this.reset()));

      this.uploadSub = upload$.subscribe(event => {
        if (HttpEventType.UploadProgress == event.type) {
          if (event.total) {
            this.uploadProgress.set(Math.round(100 * (event.loaded / event.total)));
          }
        } else if (HttpEventType.Response == event.type) {
          this.csvImportResult.set(event.body);
        }
      })
    }
  }

  reset() {
    this.uploadProgress.set(0);
    this.uploadSub.unsubscribe();
  }

  aggregate(): void {
    if (this.selectedYear && this.selectedMonth) {
      this.summaryPerDayEntryService.populateSummaryPerDayForYearAndMonth(this.selectedYear, this.selectedMonth).subscribe(data => {
        this.aggregationResult.set(data);
      })
    }
  }

  aggregationDisabled(): boolean {
    return !(this.selectedYear && this.selectedMonth);
  }
}
