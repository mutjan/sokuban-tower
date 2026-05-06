MEMORY
{
  ROM   (rx)  : ORIGIN = 0x08000000, LENGTH = 32M
  EWRAM (rwx) : ORIGIN = 0x02000000, LENGTH = 256K
  IWRAM (rwx) : ORIGIN = 0x03000000, LENGTH = 32K
}

SECTIONS
{
  . = ORIGIN(ROM);

  .text :
  {
    KEEP(*(.gbaheader))
    *(.text*)
    *(.rodata*)
  } > ROM

  .data :
  {
    __data_start__ = .;
    *(.data*)
    __data_end__ = .;
  } > EWRAM AT > ROM
  __data_lma__ = LOADADDR(.data);

  .bss (NOLOAD) :
  {
    __bss_start__ = .;
    *(.bss*)
    *(COMMON)
    __bss_end__ = .;
  } > EWRAM
}
