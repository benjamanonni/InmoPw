export const COMMERCIAL_TIMEZONE = 'America/Argentina/San_Luis';
export const INSTALLMENT_DUE_DAY = 10;
export const RENTAL_TERM_MONTHS = 24;

const COMMERCIAL_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

export interface CalendarDateParts {
    year: number;
    month: number;
    day: number;
}

const commercialDateFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: COMMERCIAL_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
});

export function getDaysInMonth(year: number, month: number): number {
    return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function formatCommercialDate(year: number, month: number, day: number): string {
    const y = String(year).padStart(4, '0');
    const m = String(month).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

export function parseCommercialDate(value: string): CalendarDateParts {
    const match = COMMERCIAL_DATE_REGEX.exec(value);
    if (match === null) {
        throw new Error(`Fecha comercial inválida (se esperaba YYYY-MM-DD): "${value}".`);
    }

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);

    if (month < 1 || month > 12) {
        throw new Error(`Mes inválido en fecha comercial: "${value}".`);
    }

    const maxDay = getDaysInMonth(year, month);
    if (day < 1 || day > maxDay) {
        throw new Error(`Día inexistente en el calendario para "${value}".`);
    }

    return { year, month, day };
}

export function isValidCommercialDate(value: string): boolean {
    try {
        parseCommercialDate(value);
        return true;
    } catch {
        return false;
    }
}

export function getLocalCommercialDate(referenceDate: Date = new Date()): string {
    const parts = commercialDateFormatter.formatToParts(referenceDate);
    const year = parts.find((part) => part.type === 'year')?.value;
    const month = parts.find((part) => part.type === 'month')?.value;
    const day = parts.find((part) => part.type === 'day')?.value;

    if (!year || !month || !day) {
        throw new Error('No se pudo calcular la fecha local comercial.');
    }

    return `${year}-${month}-${day}`;
}

export function addMonthsClamped(dateStr: string, monthsToAdd: number): string {
    if (!Number.isSafeInteger(monthsToAdd) || monthsToAdd < 0) {
        throw new Error('La cantidad de meses a sumar debe ser un entero no negativo.');
    }

    const { year, month, day } = parseCommercialDate(dateStr);
    const totalMonths = year * 12 + (month - 1) + monthsToAdd;
    const targetYear = Math.floor(totalMonths / 12);
    const targetMonth = (totalMonths % 12) + 1;
    const maxDay = getDaysInMonth(targetYear, targetMonth);
    const targetDay = Math.min(day, maxDay);

    return formatCommercialDate(targetYear, targetMonth, targetDay);
}

export function generateInstallmentDueDates(startDate: string, count: number): string[] {
    if (!Number.isSafeInteger(count) || count <= 0) {
        throw new Error('La cantidad de cuotas debe ser un entero positivo.');
    }

    const { year, month } = parseCommercialDate(startDate);
    const dueDates: string[] = [];

    for (let i = 1; i <= count; i++) {
        const totalMonths = year * 12 + (month - 1) + i;
        const dueYear = Math.floor(totalMonths / 12);
        const dueMonth = (totalMonths % 12) + 1;
        dueDates.push(formatCommercialDate(dueYear, dueMonth, INSTALLMENT_DUE_DAY));
    }

    return dueDates;
}

export function getRentalEndDate(startDate: string): string {
    return addMonthsClamped(startDate, RENTAL_TERM_MONTHS);
}

export function isRentalTermCompleted(
    startDate: string,
    currentDate: string = getLocalCommercialDate()
): boolean {
    parseCommercialDate(currentDate);
    return currentDate >= getRentalEndDate(startDate);
}