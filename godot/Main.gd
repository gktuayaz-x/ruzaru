extends Spatial

const PLAYER_SCENE = preload("res://Player.tscn")

func _ready():
	_setup_controls()
	_setup_environment()
	_build_island()
	_build_trees()
	_build_rocks()
	var player = PLAYER_SCENE.instance()
	player.translation = Vector3(0, 0.2, 5)
	add_child(player)
	_add_hud()

func _setup_controls():
	_add_key_action("move_forward", KEY_W)
	_add_key_action("move_back", KEY_S)
	_add_key_action("move_left", KEY_A)
	_add_key_action("move_right", KEY_D)
	_add_key_action("jump", KEY_SPACE)

func _add_key_action(action_name, keycode):
	if not InputMap.has_action(action_name):
		InputMap.add_action(action_name)
	var event = InputEventKey.new()
	event.scancode = keycode
	InputMap.action_add_event(action_name, event)

func _setup_environment():
	var world_environment = WorldEnvironment.new()
	var environment = Environment.new()
	environment.background_mode = Environment.BG_COLOR
	environment.background_color = Color(0.47, 0.75, 0.88)
	environment.ambient_light_color = Color(0.78, 0.82, 0.88)
	environment.ambient_light_energy = 0.8
	world_environment.environment = environment
	add_child(world_environment)

	var sunlight = DirectionalLight.new()
	sunlight.rotation_degrees = Vector3(-55, -25, 0)
	sunlight.light_color = Color(1.0, 0.94, 0.81)
	sunlight.light_energy = 1.1
	sunlight.shadow_enabled = true
	add_child(sunlight)

func _build_island():
	_add_box("Water", Vector3(100, 0.5, 100), Vector3(0, -3.8, 0), Color(0.12, 0.48, 0.72), false)
	_add_box("IslandSoil", Vector3(32, 2, 32), Vector3(0, -1.05, 0), Color(0.47, 0.29, 0.16), true)
	_add_box("Grass", Vector3(32, 0.25, 32), Vector3(0, 0.075, 0), Color(0.31, 0.66, 0.25), true)
	_add_box("NorthHill", Vector3(8, 1.5, 6), Vector3(-8, 0.9, -8), Color(0.38, 0.70, 0.29), true)
	_add_box("HillTop", Vector3(5, 1, 4), Vector3(-8, 2.15, -8), Color(0.42, 0.73, 0.31), true)

	for index in range(7):
		var x = -3.0 + index * 1.0
		_add_box("PathStone%d" % index, Vector3(0.8, 0.12, 0.65), Vector3(x, 0.22, 3.0 - index * 1.25), Color(0.78, 0.70, 0.53), false)

	_add_box("WelcomeSignPost", Vector3(0.22, 2.4, 0.22), Vector3(5, 1.2, 4), Color(0.42, 0.25, 0.13), true)
	_add_box("WelcomeSign", Vector3(2.4, 0.8, 0.18), Vector3(5, 2.55, 4), Color(0.12, 0.39, 0.68), false)

func _build_trees():
	var tree_positions = [
		Vector2(-12, -10), Vector2(-13, -5), Vector2(12, -12),
		Vector2(13, -7), Vector2(-12, 10), Vector2(12, 11),
		Vector2(8, -2), Vector2(-9, 4)
	]
	for index in range(tree_positions.size()):
		var spot = tree_positions[index]
		_add_tree(Vector3(spot.x, 0.2, spot.y), index % 2 == 0)

func _add_tree(position, pine):
	_add_box("TreeTrunk", Vector3(0.65, 2.5, 0.65), position + Vector3(0, 1.25, 0), Color(0.38, 0.22, 0.11), true)
	if pine:
		_add_box("PineLower", Vector3(2.8, 1.6, 2.8), position + Vector3(0, 2.6, 0), Color(0.12, 0.43, 0.19), false)
		_add_box("PineUpper", Vector3(2.0, 1.6, 2.0), position + Vector3(0, 3.7, 0), Color(0.16, 0.51, 0.22), false)
	else:
		_add_box("TreeCrown", Vector3(3.2, 2.3, 3.0), position + Vector3(0, 3.0, 0), Color(0.20, 0.57, 0.24), false)
		_add_box("TreeCrownTop", Vector3(2.4, 1.4, 2.3), position + Vector3(0.2, 4.2, -0.1), Color(0.26, 0.64, 0.27), false)

func _build_rocks():
	var rock_positions = [Vector3(-5, 0.35, -11), Vector3(7, 0.35, -10), Vector3(-11, 0.35, 7), Vector3(10, 0.35, 7)]
	for spot in rock_positions:
		_add_box("Rock", Vector3(1.4, 0.8, 1.2), spot, Color(0.49, 0.53, 0.55), true)

func _add_box(box_name, size, position, color, solid):
	var mesh_instance = MeshInstance.new()
	mesh_instance.name = box_name
	var mesh = CubeMesh.new()
	mesh.size = size
	mesh_instance.mesh = mesh
	var material = SpatialMaterial.new()
	material.albedo_color = color
	material.roughness = 0.9
	mesh_instance.material_override = material

	if solid:
		var body = StaticBody.new()
		body.name = box_name + "Body"
		body.translation = position
		var collision = CollisionShape.new()
		var shape = BoxShape.new()
		shape.extents = size * 0.5
		collision.shape = shape
		body.add_child(collision)
		body.add_child(mesh_instance)
		add_child(body)
	else:
		mesh_instance.translation = position
		add_child(mesh_instance)

func _add_hud():
	var layer = CanvasLayer.new()
	var label = Label.new()
	label.text = "RUZARU 3D   |   WASD: Move   SPACE: Jump   Mouse: Look   ESC: Release mouse"
	label.rect_position = Vector2(18, 14)
	label.add_color_override("font_color", Color(1, 1, 1))
	label.add_color_override("font_color_shadow", Color(0.04, 0.12, 0.17, 0.9))
	label.add_constant_override("shadow_offset_x", 2)
	label.add_constant_override("shadow_offset_y", 2)
	layer.add_child(label)

	var subtitle = Label.new()
	subtitle.text = "Explore the island. Click the game window to capture the mouse."
	subtitle.rect_position = Vector2(18, 42)
	subtitle.add_color_override("font_color", Color(0.95, 0.98, 1))
	layer.add_child(subtitle)
	add_child(layer)
