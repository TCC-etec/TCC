export type Unidade = 'KG' | 'L' | 'ML' | 'UNIT';

export interface Quantidade {
    entries: string;
    exits: string;
    donations: string;
}

export interface Mes {
    month: number;
    entries: number;
    exits: number;
    donations: number;

    quantities: {
        KG: Quantidade;
        L: Quantidade;
        ML: Quantidade;
        UNIT: Quantidade;
    };
}

export interface DadosMovimentacao {
    year: number;
    timeZone: string;
    months: Mes[];
}