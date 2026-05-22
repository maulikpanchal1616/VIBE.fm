declare module 'react-heatmap-grid' {
  import * as React from 'react';

  export interface HeatMapProps {
    xLabels: string[];
    yLabels: string[];
    data: number[][];
    xLabelsLocation?: 'top' | 'bottom';
    yLabelsLocation?: 'left' | 'right';
    xLabelsVisibility?: boolean[];
    yLabelsVisibility?: boolean[];
    xLabelWidth?: number;
    yLabelWidth?: number;
    squares?: boolean;
    height?: number;
    onClick?: (x: number, y: number) => void;
    cellStyle?: (x: number, y: number, value: number) => React.CSSProperties;
    cellRender?: (value: number) => React.ReactNode;
    title?: (value: number) => string;
  }

  export default class HeatMap extends React.Component<HeatMapProps> {}
}
