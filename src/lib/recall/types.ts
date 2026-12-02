export type RecallCard=readonly [prompt:string,answer:string];
export type RecallSet=readonly [RecallCard,RecallCard,RecallCard];
export type RecallBank=Record<string,RecallSet>;
