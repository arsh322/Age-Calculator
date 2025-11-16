import { Component, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Age {
  years: number;
  months: number;
  days: number;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule],
})
export class AppComponent {
  dob = signal(''); // Store date as YYYY-MM-DD string
  
  calculatedAge = signal<Age | null>(null);
  
  genericError = signal<string | null>(null);

  hasError = computed(() => !!this.genericError());

  onDateChange(event: Event) {
    this.dob.set((event.target as HTMLInputElement).value);
  }

  calculateAge() {
    this.resetErrors();
    const isValid = this.validateInputs();

    if (!isValid) {
      this.calculatedAge.set(null);
      return;
    }

    const [year, month, day] = this.dob().split('-').map(Number);
    const birthDate = new Date(year, month - 1, day);
    const today = new Date();
    
    let years = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();
    let days = today.getDate() - birthDate.getDate();

    if (days < 0) {
      months--;
      const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      days += lastMonth.getDate();
    }

    if (months < 0) {
      years--;
      months += 12;
    }
    
    this.calculatedAge.set({ years, months, days });
  }

  reset() {
    this.dob.set('');
    this.calculatedAge.set(null);
    this.resetErrors();
  }

  private validateInputs(): boolean {
    const dobValue = this.dob();
    if (!dobValue) {
      this.genericError.set('This field is required');
      return false;
    }
    
    const [year, month, day] = dobValue.split('-').map(Number);
    const birthDate = new Date(year, month - 1, day);
    
    // Check if the constructed date matches the input parts to catch invalid dates (e.g. month 13)
    if (birthDate.getFullYear() !== year || birthDate.getMonth() !== month - 1 || birthDate.getDate() !== day) {
        this.genericError.set('Must be a valid date');
        return false;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0); // Normalize today to midnight to compare just the date part.

    if (birthDate > today) {
        this.genericError.set('Date of birth cannot be in the future.');
        return false;
    }

    return true;
  }

  private resetErrors() {
    this.genericError.set(null);
  }
}
