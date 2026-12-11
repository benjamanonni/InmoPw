import type { OperationType } from '../types/property.js';
import {
    generateInstallmentDueDates,
    parseCommercialDate,
} from './commercialDates.js';

export const SALE_INSTALLMENT_COUNT = 12;
export const RENTAL_INSTALLMENT_COUNT = 24;
export const MIN_SALE_AMOUNT_CENTS = SALE_INSTALLMENT_COUNT;

export interface PlannedInstallment {
    numeroCuota: number;
    fechaVencimiento: string;
    importe: number;
}

export interface InstallmentPlan {
    cantidadCuotas: number;
    cuotas: PlannedInstallment[];
}

export function getInstallmentCount(tipoOperacion: OperationType): number {
    return tipoOperacion === 'VENTA'
        ? SALE_INSTALLMENT_COUNT
        : RENTAL_INSTALLMENT_COUNT;
}

export function calculateInstallmentAmounts(
    tipoOperacion: OperationType,
    importeAcordado: number
): number[] {
    if (!Number.isSafeInteger(importeAcordado) || importeAcordado <= 0) {
        throw new Error(
            'El importe acordado debe ser un entero positivo seguro expresado en centavos.'
        );
    }

    if (tipoOperacion === 'VENTA') {
        if (importeAcordado < MIN_SALE_AMOUNT_CENTS) {
            throw new Error(
                `Una venta requiere un importe mínimo de ${MIN_SALE_AMOUNT_CENTS} centavos para generar ${SALE_INSTALLMENT_COUNT} cuotas positivas.`
            );
        }

        const baseAmount = Math.floor(importeAcordado / SALE_INSTALLMENT_COUNT);
        const remainder = importeAcordado % SALE_INSTALLMENT_COUNT;

        const amounts: number[] = [];
        for (let i = 1; i <= SALE_INSTALLMENT_COUNT; i++) {
            const isLast = i === SALE_INSTALLMENT_COUNT;
            amounts.push(isLast ? baseAmount + remainder : baseAmount);
        }

        validateSaleAmounts(amounts, importeAcordado);
        return amounts;
    }

    const amounts = Array.from(
        { length: RENTAL_INSTALLMENT_COUNT },
        () => importeAcordado
    );

    validateRentalAmounts(amounts, importeAcordado);
    return amounts;
}

function validateSaleAmounts(amounts: number[], expectedTotal: number): void {
    if (amounts.length !== SALE_INSTALLMENT_COUNT) {
        throw new Error('La cantidad de cuotas generadas para la venta es inválida.');
    }

    let total = 0;
    for (const amount of amounts) {
        if (!Number.isSafeInteger(amount) || amount <= 0) {
            throw new Error('Todas las cuotas de venta deben tener un importe entero positivo.');
        }
        total += amount;
    }

    if (total !== expectedTotal) {
        throw new Error(
            `La suma de las cuotas (${total}) no coincide con el importe acordado (${expectedTotal}).`
        );
    }
}

function validateRentalAmounts(amounts: number[], expectedMonthly: number): void {
    if (amounts.length !== RENTAL_INSTALLMENT_COUNT) {
        throw new Error('La cantidad de cuotas generadas para el alquiler es inválida.');
    }

    for (const amount of amounts) {
        if (!Number.isSafeInteger(amount) || amount !== expectedMonthly || amount <= 0) {
            throw new Error('Cada cuota de alquiler debe coincidir con el importe mensual acordado.');
        }
    }
}

export function buildInstallmentPlan(
    tipoOperacion: OperationType,
    importeAcordado: number,
    fechaInicio: string
): InstallmentPlan {
    parseCommercialDate(fechaInicio);

    const cantidadCuotas = getInstallmentCount(tipoOperacion);
    const amounts = calculateInstallmentAmounts(tipoOperacion, importeAcordado);
    const dueDates = generateInstallmentDueDates(fechaInicio, cantidadCuotas);

    if (amounts.length !== cantidadCuotas || dueDates.length !== cantidadCuotas) {
        throw new Error('Inconsistencia entre la cantidad de importes y fechas de vencimiento.');
    }

    const cuotas: PlannedInstallment[] = amounts.map((importe, index) => ({
        numeroCuota: index + 1,
        fechaVencimiento: dueDates[index]!,
        importe,
    }));

    return {
        cantidadCuotas,
        cuotas,
    };
}