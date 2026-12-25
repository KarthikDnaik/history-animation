import { stage, DSet } from "./stage"; export const buildBari = async (): Promise<DSet> => stage(); export const buildVenice = buildBari;
