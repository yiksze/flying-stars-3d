"""Link each GLSL pair in a local OpenGL 4.3 context. Needs moderngl."""
from pathlib import Path
import moderngl

ROOT = Path(__file__).resolve().parent
PAIRS = {
    "plume33G": ("screen", "horizon08"),
    "plasma34F": ("screen", "horizon08"),
    "sun35F": ("screen", "horizon08"),
    "sweep36C": ("screen", "horizon08"),
    "shards39C": ("shards09", "shards09"),
    "lunar41F": ("lunar10", "selene41C"),
    "dust41A": ("screen", "selene41C"),
    "atlas44T": ("screen", None),
}


def sources(name):
    vertex, shared = PAIRS[name]
    def read(path):
        return (ROOT / path).read_text(encoding="utf-8")
    common = read(shared + ".glsl") if shared else ""
    return (read(vertex + ".vert").replace("//COMMON", common),
            read(name + ".frag").replace("//COMMON", common))


if __name__ == "__main__":
    context = moderngl.create_standalone_context(require=430)
    for fragment in PAIRS:
        v, f = sources(fragment)
        p = context.program(vertex_shader=v, fragment_shader=f)
        print(fragment, "linked")
        p.release()
    context.release()
