TARGET := sokuban_tower
BUILD := ../dist/gba-build
OUT := ../dist

CC := clang
LD := arm-none-eabi-ld
OBJCOPY := arm-none-eabi-objcopy

CFLAGS := -target arm-none-eabi -mcpu=arm7tdmi -mthumb -O2 -Wall -Wextra -ffreestanding -fno-builtin -fno-common
ASFLAGS := -target arm-none-eabi -mcpu=arm7tdmi -mthumb
LDFLAGS := -T linker.ld

SOURCES := src/crt0.s src/main.c
OBJECTS := $(patsubst src/%,$(BUILD)/%,$(SOURCES:.c=.o))
OBJECTS := $(OBJECTS:.s=.o)

.PHONY: all clean

all: $(OUT)/$(TARGET).gba

$(OUT)/$(TARGET).gba: $(OUT)/$(TARGET).bin tools/fix-gba-header.mjs
	node tools/fix-gba-header.mjs $< $@

$(OUT)/$(TARGET).bin: $(OUT)/$(TARGET).elf
	$(OBJCOPY) -O binary $< $@

$(OUT)/$(TARGET).elf: $(OBJECTS) linker.ld | $(OUT)
	$(LD) $(LDFLAGS) $(OBJECTS) -o $@

$(BUILD)/%.o: src/%.c | $(BUILD)
	$(CC) $(CFLAGS) -c $< -o $@

$(BUILD)/%.o: src/%.s | $(BUILD)
	$(CC) $(ASFLAGS) -c $< -o $@

$(BUILD) $(OUT):
	mkdir -p $@

clean:
	rm -rf $(BUILD) $(OUT)/$(TARGET).elf $(OUT)/$(TARGET).bin $(OUT)/$(TARGET).gba
