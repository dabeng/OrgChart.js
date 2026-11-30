import * as standalone from './dist/js/orgchart.min.js';

const { default: OrgChart = globalThis.OrgChart } = standalone;
export default OrgChart;