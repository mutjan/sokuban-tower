    .section .gbaheader, "a", %progbits
    .arm
    .global __gba_header
__gba_header:
    b _start
    .space 188

    .section .text.start, "ax", %progbits
    .arm
    .global _start
    .extern main
    .extern __data_lma__
    .extern __data_start__
    .extern __data_end__
    .extern __bss_start__
    .extern __bss_end__

_start:
    ldr sp, =0x03007F00

    ldr r0, =__data_lma__
    ldr r1, =__data_start__
    ldr r2, =__data_end__
1:
    cmp r1, r2
    ldrlo r3, [r0], #4
    strlo r3, [r1], #4
    blo 1b

    ldr r0, =__bss_start__
    ldr r1, =__bss_end__
    mov r2, #0
2:
    cmp r0, r1
    strlo r2, [r0], #4
    blo 2b

    bl main
3:
    b 3b

    .section .note.GNU-stack, "", %progbits
