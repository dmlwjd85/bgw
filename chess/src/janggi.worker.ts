import { jSearch } from './janggi-search';
self.onmessage = ({ data }) => {
  self.postMessage(jSearch(data.position, data.depth, data.ms));
};
