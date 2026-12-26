extends KinematicBody

export var move_speed = 7.0
export var turn_speed = 4.0
export var jump_speed = 8.5
export var gravity = 22.0
export var mouse_sensitivity = 0.003

var velocity = Vector3.ZERO
var camera_yaw = 0.0
var camera_pitch = -0.16

var camera_pivot

func _ready():
	_build_avatar()
	_build_camera()

func _physics_process(delta):
	var horizontal = Input.get_action_strength("move_right") - Input.get_action_strength("move_left")
	var forward_input = Input.get_action_strength("move_forward") - Input.get_action_strength("move_back")
	var local_input = Vector2(horizontal, forward_input)
	var direction = Vector3.ZERO
	if local_input.length() > 0.01:
		local_input = local_input.normalized()
		var basis = camera_pivot.global_transform.basis
		direction = (basis.x * local_input.x - basis.z * local_input.y).normalized()
		var target_yaw = atan2(-direction.x, -direction.z)
		rotation.y = lerp_angle(rotation.y, target_yaw, min(turn_speed * delta, 1.0))

	velocity.x = direction.x * move_speed
	velocity.z = direction.z * move_speed
	if is_on_floor():
		if Input.is_action_just_pressed("jump"):
			velocity.y = jump_speed
		else:
			velocity.y = 0
	else:
		velocity.y -= gravity * delta

	velocity = move_and_slide(velocity, Vector3.UP)
	if translation.y < -12:
		translation = Vector3(0, 0.5, 5)
		velocity = Vector3.ZERO

func _input(event):
	if event is InputEventMouseButton and event.button_index == BUTTON_LEFT and event.pressed:
		Input.set_mouse_mode(Input.MOUSE_MODE_CAPTURED)
	elif event is InputEventKey and event.scancode == KEY_ESCAPE and event.pressed:
		Input.set_mouse_mode(Input.MOUSE_MODE_VISIBLE)
	elif event is InputEventMouseMotion and Input.get_mouse_mode() == Input.MOUSE_MODE_CAPTURED:
		camera_yaw -= event.relative.x * mouse_sensitivity
		camera_pitch = clamp(camera_pitch - event.relative.y * mouse_sensitivity, -0.65, 0.35)
		camera_pivot.rotation = Vector3(camera_pitch, camera_yaw, 0)

func _build_avatar():
	_add_part("Torso", Vector3(0.95, 0.9, 0.48), Vector3(0, 1.25, 0), Color(0.07, 0.39, 0.78))
	_add_part("Head", Vector3(0.72, 0.72, 0.72), Vector3(0, 2.1, 0), Color(0.98, 0.76, 0.35))
	_add_part("LeftArm", Vector3(0.32, 0.9, 0.38), Vector3(-0.65, 1.25, 0), Color(0.98, 0.76, 0.35))
	_add_part("RightArm", Vector3(0.32, 0.9, 0.38), Vector3(0.65, 1.25, 0), Color(0.98, 0.76, 0.35))
	_add_part("LeftLeg", Vector3(0.4, 0.82, 0.42), Vector3(-0.24, 0.42, 0), Color(0.16, 0.24, 0.67))
	_add_part("RightLeg", Vector3(0.4, 0.82, 0.42), Vector3(0.24, 0.42, 0), Color(0.16, 0.24, 0.67))

func _add_part(part_name, size, position, color):
	var part = MeshInstance.new()
	part.name = part_name
	var mesh = CubeMesh.new()
	mesh.size = size
	part.mesh = mesh
	var material = SpatialMaterial.new()
	material.albedo_color = color
	material.roughness = 0.8
	part.material_override = material
	part.translation = position
	add_child(part)

func _build_camera():
	camera_pivot = Spatial.new()
	camera_pivot.name = "CameraPivot"
	camera_pivot.translation = Vector3(0, 1.5, 0)
	camera_pivot.rotation = Vector3(camera_pitch, camera_yaw, 0)
	add_child(camera_pivot)

	var camera = Camera.new()
	camera.name = "Camera"
	camera.translation = Vector3(0, 2.0, 7.0)
	camera.rotation = Vector3(-0.16, 0, 0)
	camera.current = true
	camera_pivot.add_child(camera)
