import { Program, type UniformInfo } from "ogl";

/**
 * OGL's Program asks for the link status inside its constructor, and that
 * question freezes the page until the driver has compiled the shaders: seconds
 * on a first visit. This one only submits them. Poll `compiling()`, then read
 * the result once with `complete()` before drawing.
 */
export class DeferredProgram extends Program {
  // OGL calls it from its constructor, so it cannot rely on fields of this class.
  override setShaders({
    vertex,
    fragment,
  }: {
    vertex: string;
    fragment: string;
  }) {
    const { gl, program, vertexShader, fragmentShader } = this;
    // Enabled before linking, so polling this link costs nothing.
    gl.getExtension("KHR_parallel_shader_compile");
    gl.shaderSource(vertexShader, vertex);
    gl.shaderSource(fragmentShader, fragment);
    gl.compileShader(vertexShader);
    gl.compileShader(fragmentShader);
    gl.linkProgram(program);
  }

  /** Never waits. A browser without the extension cannot tell: it says no. */
  compiling() {
    const { gl, program } = this;
    const parallel = gl.getExtension("KHR_parallel_shader_compile");
    return (
      parallel !== null &&
      !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)
    );
  }

  /** The rest of OGL's setShaders. A failed compilation also fails the link. */
  complete() {
    const { gl, program } = this;
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn(
        gl.getProgramInfoLog(program),
        gl.getShaderInfoLog(this.vertexShader),
        gl.getShaderInfoLog(this.fragmentShader),
      );
      return false;
    }
    this.uniformLocations = new Map();
    const uniforms = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < uniforms; i++) {
      const uniform = gl.getActiveUniform(program, i) as UniformInfo;
      const location = gl.getUniformLocation(program, uniform.name)!;
      this.uniformLocations.set(uniform, location);
      const [name, ...components] = uniform.name.match(/(\w+)/g)!;
      uniform.uniformName = name;
      uniform.nameComponents = components;
    }
    this.attributeLocations = new Map();
    const names: string[] = [];
    const attributes = gl.getProgramParameter(program, gl.ACTIVE_ATTRIBUTES);
    for (let i = 0; i < attributes; i++) {
      const attribute = gl.getActiveAttrib(program, i)!;
      const location = gl.getAttribLocation(program, attribute.name);
      if (location === -1) continue; // Built-in inputs such as gl_VertexID.
      names[location] = attribute.name;
      this.attributeLocations.set(attribute, location);
    }
    this.attributeOrder = names.join("");
    return true;
  }
}
