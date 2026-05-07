import eruda from 'eruda';
import { getURLParams } from '@src/utils';

if (getURLParams('debug')) eruda.init();
