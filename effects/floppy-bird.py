import hyperion
import time
import random

# --- Get args ---
led_count = hyperion.ledCount
sleep_time = 0.05 / float(hyperion.args.get('speed', 1.0))
bird_size = int(hyperion.args.get('bird_size', 2))
bird_color = tuple(hyperion.args.get('bird_color', (255, 255, 0)))
pipe_color = tuple(hyperion.args.get('pipe_color', (0, 255, 0)))
sky_color = tuple(hyperion.args.get('sky_color', (135, 206, 235)))
pipe_width = int(hyperion.args.get('pipe_width', 3)) # This is a duration in frames
pipe_gap = int(hyperion.args.get('pipe_gap', 8))

# --- Bird physics ---
bird_y = float(led_count // 2)
bird_vy = 0.0
gravity = -0.3
jump_power = 1.5

# --- Pipe generation ---
pipe_timer = 0
pipe_spawn_time = 70 # frames
pipes = [] # list of [y_center, active_time]

# --- Game state ---
game_over = False
frame = 0

while not hyperion.abort():
    frame += 1

    # --- Bird logic ---
    if not game_over:
        # Auto jump for demonstration
        if frame % 20 == 0:
            bird_vy = jump_power

        bird_vy += gravity
        bird_y += bird_vy

        # Keep bird on screen
        if bird_y >= led_count - bird_size:
            bird_y = float(led_count - bird_size)
            bird_vy = 0.0
        if bird_y < 0:
            bird_y = 0.0
            bird_vy = 0.0

    # --- Pipe logic ---
    if not game_over:
        pipe_timer -= 1
        if pipe_timer <= 0:
            pipe_timer = pipe_spawn_time
            # Ensure gap is not too close to the edges
            gap_center = random.randint(pipe_gap, led_count - pipe_gap)
            pipes.append([gap_center, pipe_width])

        for pipe in pipes:
            pipe[1] -= 1

        # Remove pipes that have passed
        pipes = [p for p in pipes if p[1] > 0]

    # --- Drawing ---
    led_data = bytearray(led_count * 3)

    # Find the current pipe to draw
    active_pipe = None
    if pipes:
        active_pipe = pipes[0]

    for i in range(led_count):
        is_pipe_section = False
        if active_pipe:
            gap_start = active_pipe[0] - pipe_gap // 2
            gap_end = active_pipe[0] + pipe_gap // 2
            if not (gap_start <= i < gap_end):
                is_pipe_section = True

        if is_pipe_section:
            led_data[i*3:i*3+3] = pipe_color
        else:
            led_data[i*3:i*3+3] = sky_color

    # Draw bird
    for i in range(bird_size):
        pos = int(bird_y) + i
        if 0 <= pos < led_count:
            led_data[pos*3:pos*3+3] = bird_color

    # --- Collision Detection ---
    if not game_over and active_pipe:
        bird_start_y = int(bird_y)
        bird_end_y = bird_start_y + bird_size
        gap_start_y = active_pipe[0] - pipe_gap // 2
        gap_end_y = active_pipe[0] + pipe_gap // 2

        # Check if the bird is outside the gap
        if bird_end_y <= gap_start_y or bird_start_y >= gap_end_y:
            game_over = True

    if game_over:
        # Flash red on game over
        if frame % 4 < 2:
             for i in range(led_count):
                 led_data[i*3:i*3+3] = (255,0,0)
        else:
             for i in range(led_count):
                 led_data[i*3:i*3+3] = (0,0,0)

    # --- Send data to Hyperion ---
    hyperion.setColor(led_data)
    time.sleep(sleep_time)
