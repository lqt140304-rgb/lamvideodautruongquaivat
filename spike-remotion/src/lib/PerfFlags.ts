// TEMP benchmark toggles (remove after perf work)
import {getInputProps} from 'remotion';
export const PF = (k: string): boolean => { try { return !!((getInputProps() as any).perf ?? {})[k]; } catch { return false; } };
