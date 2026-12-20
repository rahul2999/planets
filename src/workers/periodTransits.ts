import { periodTransits, type TransitQuery } from '../astrology/periodTransits';
self.onmessage = (event: MessageEvent<TransitQuery>) => self.postMessage(periodTransits(event.data));
