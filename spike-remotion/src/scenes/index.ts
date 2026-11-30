import React from 'react';
import {SceneProps} from './types';
import {S1, S7, S8} from './Pit';
import {S2, S3, S4} from './Early';
import {S5, S6} from './Mid';
import {S9, S10} from './End';

export const SCENES: React.FC<SceneProps>[] = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10];
