// Fit a true rotation + translation to the observed marker points. The legacy
// homography estimate can contain shear; merely normalising its quaternion moves
// the marker corners. Refit translation AND rotation after removing that shear.
export function refineRigidPose(THREE, transform, observations, dimensions, K) {
  if (!transform) return null;
  const width=dimensions[0], cx=width/2, cy=dimensions[1]/2;
  const m=new THREE.Matrix4().set(...transform[0],...transform[1],...transform[2],0,0,0,1);
  const q=new THREE.Quaternion(),p=new THREE.Vector3(),s=new THREE.Vector3();
  m.decompose(p,q,s);q.normalize();
  const matrix=new THREE.Matrix4().makeRotationFromQuaternion(q).elements;
  let R=[[matrix[0],matrix[4],matrix[8]],[matrix[1],matrix[5],matrix[9]],[matrix[2],matrix[6],matrix[10]]];
  let t=transform.map(row=>(row[0]*cx+row[1]*cy+row[3])/width);
  const points=observations.worldCoords.map(v=>[(v.x-cx)/width,(v.y-cy)/width,v.z/width]);
  const residual=(r,tr)=>{
    const errors=[];
    for(let i=0;i<points.length;i++){
      const a=points[i],v=r.map((row,j)=>row[0]*a[0]+row[1]*a[1]+row[2]*a[2]+tr[j]);
      if(v[2]<=.01 || !v.every(Number.isFinite)) return null;
      errors.push(K[0][0]*v[0]/v[2]+K[0][2]-observations.screenCoords[i].x,
        K[1][1]*v[1]/v[2]+K[1][2]-observations.screenCoords[i].y);
    }
    return errors;
  };
  const cost=e=>e?e.reduce((sum,v)=>sum+(Math.abs(v)<=2.5?v*v:5*Math.abs(v)-6.25),0):Infinity;
  const moved=(r,tr,d)=>{
    const rotation=new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(d[0],d[1],d[2]).normalize(),Math.hypot(d[0],d[1],d[2]))).elements;
    const a=[[rotation[0],rotation[4],rotation[8]],[rotation[1],rotation[5],rotation[9]],[rotation[2],rotation[6],rotation[10]]];
    return {r:a.map(row=>[0,1,2].map(j=>row.reduce((sum,v,k)=>sum+v*r[k][j],0))),t:tr.map((v,i)=>v+d[i+3])};
  };
  let e=residual(R,t),score=cost(e),lambda=.001;
  if(!Number.isFinite(score)) return null;
  for(let iteration=0;iteration<18;iteration++){
    if(score<1e-8)break;
    const J=[];
    for(let axis=0;axis<6;axis++){
      const step=[0,0,0,0,0,0];step[axis]=.00001;
      const v=moved(R,t,step),next=residual(v.r,v.t);
      if(!next)return null;
      J.push(next.map((value,i)=>(value-e[i])/.00001));
    }
    const A=Array.from({length:6},()=>Array(7).fill(0));
    for(let i=0;i<e.length;i++){
      const weight=Math.min(1,2.5/Math.max(.000001,Math.abs(e[i])));
      for(let row=0;row<6;row++){
        A[row][6]-=weight*J[row][i]*e[i];
        for(let col=0;col<6;col++)A[row][col]+=weight*J[row][i]*J[col][i];
      }
    }
    for(let i=0;i<6;i++)A[i][i]+=lambda*Math.max(1,A[i][i]);
    const delta=solve(A);
    if(!delta)break;
    const candidate=moved(R,t,delta),next=residual(candidate.r,candidate.t),nextScore=cost(next);
    if(nextScore<score){
      R=candidate.r;t=candidate.t;e=next;
      const improvement=score-nextScore;score=nextScore;lambda=Math.max(.0000001,lambda/3);
      if(improvement<.00001 || Math.hypot(...delta)<.000001)break;
    }else lambda*=10;
  }
  return R.map((row,i)=>[...row,t[i]*width-row[0]*cx-row[1]*cy]);
}

function solve(a){
  for(let col=0;col<6;col++){
    let pivot=col;
    for(let row=col+1;row<6;row++)if(Math.abs(a[row][col])>Math.abs(a[pivot][col]))pivot=row;
    if(Math.abs(a[pivot][col])<1e-12)return null;
    [a[col],a[pivot]]=[a[pivot],a[col]];
    const divisor=a[col][col];for(let j=col;j<=6;j++)a[col][j]/=divisor;
    for(let row=0;row<6;row++)if(row!==col){const factor=a[row][col];for(let j=col;j<=6;j++)a[row][j]-=factor*a[col][j];}
  }
  const result=a.map(row=>row[6]);return result.every(Number.isFinite)?result:null;
}
