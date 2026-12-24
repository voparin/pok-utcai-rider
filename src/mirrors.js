// The rear view. One camera looks back from the vehicle and draws what is really behind into a small texture; every mirror
// of the vehicle shows its own window of that picture, flipped left to right as a mirror does.
import * as T from 'three';
import { mobile } from './geo.js';
const W = mobile ? 256 : 384, H = mobile ? 86 : 128, HFOV = 100, FAR = 140;
export const rearView = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType }); // linear light, so the mirror is tone mapped once, like the rest
const glass = new T.MeshBasicMaterial({ map: rearView.texture, color: '#dfe4e6', fog: false });
// The window of each mirror in the camera picture: u from the camera's left (the vehicle's right), v from the bottom. Width / height follows the shape of the glass.
export const WINDOWS = { left: [.56, .94], right: [.06, .44], centre: [.2, .8] };
export function mirrorMesh(geo, side, aspect) {
  const [u0, u1] = WINDOWS[side], dv = Math.min(1, (u1 - u0) * W / H / aspect), v0 = .48 - dv / 2, uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, u1 - uv.getX(i) * (u1 - u0), v0 + uv.getY(i) * dv);
  const m = new T.Mesh(geo, glass); m.name = 'mirror-' + side; return m;
}
export function createMirrors(renderer, scene) {
  const cam = new T.PerspectiveCamera(2 * Math.atan(Math.tan(HFOV * Math.PI / 360) * H / W) * 180 / Math.PI, W / H, .3, FAR); let n = 0;
    function draw() {
    const hidden = scene.children.filter(o => o.visible && o.userData.cls === 'grass'), near = scene.children.filter(o => o.userData.cheap).map(o => [o, o.geometry]); // blades are too small to show; near trees and cars are drawn with their far copies' shapes
    for (const [o] of near) o.geometry = o.userData.cheap.geometry; const cut = scene.children.filter(o => o.userData.by !== undefined).map(o => [o, o.count]); for (const [o] of cut) o.count = o.userData.by; // and of the far copies only those near enough to see
    const auto = renderer.shadowMap.autoUpdate, was = renderer.getRenderTarget(); for (const o of hidden) o.visible = false; renderer.shadowMap.autoUpdate = false; // the shadows of the last frame serve
    renderer.setRenderTarget(rearView); renderer.render(scene, cam); renderer.setRenderTarget(was); renderer.shadowMap.autoUpdate = auto; for (const o of hidden) o.visible = true; for (const [o, g] of near) o.geometry = g; for (const [o, c] of cut) o.count = c;
  }
  return { cam, draw, target: rearView,
    // every second frame, only for a vehicle that has mirrors; the own vehicle is left out of the picture
    update(bike, force) {
      if (!bike.hasMirrors || !bike.body.visible || (++n & 1 && !force)) return false;
      const r = bike.rig, high = bike.mode === 'car' ? 1.3 : 1.25; r.updateMatrixWorld(true);
      cam.position.set(0, high, bike.mode === 'car' ? 1.2 : .2).applyMatrix4(r.matrixWorld); cam.quaternion.copy(r.quaternion).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI)); cam.updateMatrixWorld();
      bike.body.visible = false; draw(); bike.body.visible = true; return true; // the body only: the headlamp stays, a light less would rebuild every shader
    } };
}
