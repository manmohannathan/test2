// The bundled tracker defaults to the 128px tracking image. These targets also
// contain 256px data: use it to reduce the quantisation of the estimated plane.
export function improveTrackingResolution(controller) {
  const previous = controller.tracker;
  const data = previous?.trackingDataList;
  if (!data?.length || !data.every(frames => frames.length >= 2)) return;
  const selected = data.map(frames => {
    const detailed = frames.filter(f => f.width <= 256 && f.height <= 256)
      .sort((a,b) => b.width*b.height-a.width*a.height)[0] || frames[1];
    return [frames[0], detailed];
  });
  controller.tracker = new previous.constructor(controller.markerDimensions, selected,
    controller.projectionTransform, controller.inputWidth, controller.inputHeight, controller.debugMode);
  for (const name of ['featurePointsListT','imagePixelsListT','imagePropertiesListT']) {
    previous[name]?.forEach(t => t.dispose());
  }
}

// Follow MindAR's four-point acceptance. At oblique angles fewer features can
// remain visible; coverage and residuals are diagnostics, not acquisition gates.
export function assessPose(transform, observations, dimensions, projection) {
  const world = observations?.worldCoords || [], screen = observations?.screenCoords || [];
  const fail = reason => ({valid:false, reason, points:world.length});
  if (!transform || world.length < 4 || world.length !== screen.length) return fail('features');
  if (transform.length !== 3 || transform.some(r => r.length !== 4 || !r.every(Number.isFinite))) return fail('matrix');
  const errors=[], xs=[], ys=[];
  for (let i=0;i<world.length;i++) {
    const p=world[i], v=transform.map(r=>r[0]*p.x+r[1]*p.y+r[2]*p.z+r[3]);
    if (!v.every(Number.isFinite) || v[2]<=0) return fail('depth');
    const error=Math.hypot(projection[0][0]*v[0]/v[2]+projection[0][2]-screen[i].x,
      projection[1][1]*v[1]/v[2]+projection[1][2]-screen[i].y);
    if (!Number.isFinite(error)) return fail('projection');
    errors.push(error);
    if(error<=4){xs.push(p.x/dimensions[0]);ys.push(p.y/dimensions[1]);}
  }
  errors.sort((a,b)=>a-b);
  if(!xs.length)return {valid:true,points:world.length,inliers:0,rms:Math.sqrt(errors.reduce((sum,e)=>sum+e*e,0)/errors.length)};
  const spanX=Math.max(...xs)-Math.min(...xs),spanY=Math.max(...ys)-Math.min(...ys);
  const mx=xs.reduce((a,b)=>a+b,0)/xs.length,my=ys.reduce((a,b)=>a+b,0)/ys.length;
  let xx=0,yy=0,xy=0;
  xs.forEach((x,i)=>{const dx=x-mx,dy=ys[i]-my;xx+=dx*dx;yy+=dy*dy;xy+=dx*dy;});
  // Keep coverage diagnostics without rejecting foreshortened target views.
  const area=(xx*yy-xy*xy)/(xs.length*xs.length);
  return {valid:true, points:world.length, inliers:xs.length, spanX, spanY, coverageArea:area,
    rms:Math.sqrt(errors.reduce((sum,e)=>sum+e*e,0)/errors.length)};
}
