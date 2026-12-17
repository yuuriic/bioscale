import { Mesh, type BufferGeometry, type Object3D } from "three";

const mounts = new WeakMap<BufferGeometry, number>();

/**
 * Solta os buffers de GPU da prévia após a última desmontagem. Os atributos
 * continuam em cache no loader para que a geometria possa voltar ao Canvas.
 */
export function retainPreviewGeometry(root: Object3D): () => void {
  const geometries = new Set<BufferGeometry>();
  root.traverse((object) => {
    if (object instanceof Mesh) geometries.add(object.geometry);
  });
  for (const geometry of geometries) {
    mounts.set(geometry, (mounts.get(geometry) ?? 0) + 1);
  }
  return () => {
    for (const geometry of geometries) {
      const remaining = (mounts.get(geometry) ?? 1) - 1;
      if (remaining > 0) {
        mounts.set(geometry, remaining);
      } else {
        mounts.set(geometry, 0);
        // Outra instância da mesma prévia pode montar no mesmo commit.
        queueMicrotask(() => {
          if (mounts.get(geometry) === 0) {
            mounts.delete(geometry);
            geometry.dispose();
          }
        });
      }
    }
  };
}
