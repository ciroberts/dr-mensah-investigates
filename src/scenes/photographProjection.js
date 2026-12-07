// Project a flat approved print onto the four corners of a physical frame.
export function photographMatrix(corners, planeWidth, planeHeight) {
  const points = corners.map(([x, y]) => [x * planeWidth / 100, y * planeHeight / 100]);
  const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]] = points;
  const dx1=x1-x2, dx2=x3-x2, dx3=x0-x1+x2-x3;
  const dy1=y1-y2, dy2=y3-y2, dy3=y0-y1+y2-y3;
  const denominator=dx1*dy2-dx2*dy1;
  const g=Math.abs(denominator)<1e-8 ? 0 : (dx3*dy2-dx2*dy3)/denominator;
  const h=Math.abs(denominator)<1e-8 ? 0 : (dx1*dy3-dx3*dy1)/denominator;
  const a=x1-x0+g*x1, b=x3-x0+h*x3;
  const d=y1-y0+g*y1, e=y3-y0+h*y3;
  return [a/1000,d/1000,0,g/1000,b/(2000/3),e/(2000/3),0,h/(2000/3),0,0,1,0,x0,y0,0,1];
}
