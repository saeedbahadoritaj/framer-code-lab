import React, { useState, useEffect, useMemo, useCallback } from "react"
import { addPropertyControls, ControlType } from "framer"

type Player = "X" | "O" | null
type Winner = Player | "Draw"

interface Props {
    cardBg: string
    cardBorder: string
    cardHoverBg: string
    cardHoverBorder: string
    cellBg: string
    cellBorder: string
    cellHoverBg: string
    xColor: string
    oColor: string
    textColor: string
    mutedTextColor: string
    borderRadius: number // درصد نسبت به عرض کارت
    paddingScale: number // درصد نسبت به عرض کارت
    boardScale: number // درصد از فضای قابل استفاده
    appearEnabled: boolean
    appearDuration: number // ثانیه
    style?: React.CSSProperties
}

const WINNING_LINES = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
]

const checkWinner = (squares: Player[]) => {
    for (const line of WINNING_LINES) {
        const [a, b, c] = line
        if (
            squares[a] &&
            squares[a] === squares[b] &&
            squares[a] === squares[c]
        ) {
            return { winner: squares[a] as Winner, line }
        }
    }
    if (squares.every((s) => s !== null)) {
        return { winner: "Draw" as Winner, line: null }
    }
    return null
}

const getComputerMove = (board: Player[]): number => {
    const empty = board
        .map((v, i) => (v === null ? i : -1))
        .filter((i) => i !== -1)
    if (empty.length === 0) return -1

    for (const idx of empty) {
        const copy = [...board]
        copy[idx] = "O"
        if (checkWinner(copy)?.winner === "O") return idx
    }
    if (Math.random() < 0.82) {
        for (const idx of empty) {
            const copy = [...board]
            copy[idx] = "X"
            if (checkWinner(copy)?.winner === "X") return idx
        }
    }
    if (board[4] === null && Math.random() < 0.75) return 4
    return empty[Math.floor(Math.random() * empty.length)]
}

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 */
export default function TicTacToe(props: Props) {
    const {
        cardBg,
        cardBorder,
        cardHoverBg,
        cardHoverBorder,
        cellBg,
        cellBorder,
        cellHoverBg,
        xColor,
        oColor,
        borderRadius,
        paddingScale,
        boardScale,
        mutedTextColor,
        appearEnabled,
        appearDuration,
        style,
    } = props

    const [board, setBoard] = useState<Player[]>(Array(9).fill(null))
    const [isPlayerTurn, setIsPlayerTurn] = useState(true)
    const [isCardHover, setIsCardHover] = useState(false)
    const [winnerInfo, setWinnerInfo] = useState<{
        winner: Winner | null
        line: number[] | null
    }>({ winner: null, line: null })

    const isDraw = winnerInfo.winner === "Draw"

    const resetGame = useCallback(() => {
        setBoard(Array(9).fill(null))
        setIsPlayerTurn(true)
        setWinnerInfo({ winner: null, line: null })
    }, [])

    // نوبت کامپیوتر
    useEffect(() => {
        if (isPlayerTurn || winnerInfo.winner) return
        const timer = setTimeout(() => {
            const move = getComputerMove(board)
            if (move === -1) return
            const next = [...board]
            next[move] = "O"
            setBoard(next)
            const result = checkWinner(next)
            if (result) setWinnerInfo(result)
            else setIsPlayerTurn(true)
        }, 350)
        return () => clearTimeout(timer)
    }, [isPlayerTurn, board, winnerInfo.winner])

    // ریست خودکار بعد از مساوی
    useEffect(() => {
        if (!isDraw) return
        const t = setTimeout(resetGame, 1500)
        return () => clearTimeout(t)
    }, [isDraw, resetGame])

    const handleCellClick = (index: number) => {
        if (board[index] || !isPlayerTurn || winnerInfo.winner) return
        const next = [...board]
        next[index] = "X"
        setBoard(next)
        const result = checkWinner(next)
        if (result) setWinnerInfo(result)
        else setIsPlayerTurn(false)
    }

    const statusText = useMemo(() => {
        if (winnerInfo.winner === "X") return "You Won! 🎉"
        if (winnerInfo.winner === "O") return "AI Won 🤖"
        if (isDraw) return "Draw! Restarting..."
        return isPlayerTurn ? "Your Turn! (X/O)" : "AI Thinking..."
    }, [winnerInfo.winner, isDraw, isPlayerTurn])

    // واحدهای نسبی؛ همه نسبت به کارت (container) هستن
    const pad = `${paddingScale}cqw`
    const radius = `${borderRadius}cqw`
    const gap = "2.4cqmin"
    const cellRadius = "4cqmin"

    const rootBg = isCardHover ? cardHoverBg : cardBg
    const rootBorder = isDraw
        ? xColor
        : isCardHover
          ? cardHoverBorder
          : cardBorder

    return (
        <div
            onMouseEnter={() => setIsCardHover(true)}
            onMouseLeave={() => setIsCardHover(false)}
            style={{
                ...style,
                width: "100%",
                height: "100%",
                minWidth: 0,
                minHeight: 0,
                containerType: "size", // کلید اصلی: واحدهای cq نسبت به همین کارت
                boxSizing: "border-box",
                backgroundColor: rootBg,
                borderRadius: radius,
                border: `1px solid ${rootBorder}`,
                boxShadow: isDraw
                    ? `0 0 0 1px ${xColor}, inset 0 0 24px rgba(254,122,122,0.12)`
                    : "none",
                transition:
                    "background-color .3s ease, border-color .3s ease, box-shadow .25s ease",
                fontFamily: "'Inter', sans-serif",
                userSelect: "none",
                position: "relative",
                overflow: "hidden",
                // انیمیشن ظهور هنگام لود صفحه
                animation: appearEnabled
                    ? `ttt-appear ${appearDuration}s cubic-bezier(.22,1,.36,1) both`
                    : "none",
            }}
        >
            <style>{`
                @keyframes ttt-appear {
                    0% { opacity: 0; transform: translateY(18px) scale(.97); }
                    100% { opacity: 1; transform: translateY(0) scale(1); }
                }
                @keyframes ttt-appear-reduced {
                    0% { opacity: 0; }
                    100% { opacity: 1; }
                }
                @media (prefers-reduced-motion: reduce) {
                    [data-ttt-root] { animation-name: ttt-appear-reduced !important; }
                }
                @keyframes ttt-popIn {
                    0% { transform: scale(.55); opacity: 0; }
                    100% { transform: scale(1); opacity: 1; }
                }
                @keyframes ttt-shake {
                    0%,100% { transform: translateX(0); }
                    20% { transform: translateX(-4px); }
                    40% { transform: translateX(4px); }
                    60% { transform: translateX(-3px); }
                    80% { transform: translateX(3px); }
                }
            `}</style>

            {/* لایه داخلی با پدینگ نسبی */}
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    boxSizing: "border-box",
                    padding: pad,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: "3cqh",
                    minHeight: 0,
                }}
            >
                {/* ناحیه برد: کل عرض و فضای باقی‌مانده رو می‌گیره */}
                <div
                    style={{
                        flex: 1,
                        minHeight: 0,
                        minWidth: 0,
                        width: "100%",
                        display: "flex",
                        animation: isDraw ? "ttt-shake .35s ease" : "none",
                    }}
                >
                    <div
                        style={{
                            // برد کل عرض و ارتفاع ناحیه رو می‌گیره (خونه‌ها مستطیلی)
                            width: "100%",
                            height: "100%",
                            transform: `scale(${boardScale / 100})`,
                            display: "grid",
                            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                            gridTemplateRows: "repeat(3, minmax(0, 1fr))",
                            gap,
                        }}
                    >
                        {board.map((cell, index) => {
                            const isWinning =
                                winnerInfo.line?.includes(index) ?? false
                            const clickable =
                                cell === null &&
                                isPlayerTurn &&
                                !winnerInfo.winner

                            const bg = isDraw
                                ? "rgba(254,122,122,0.08)"
                                : isWinning
                                  ? "rgba(254,122,122,0.18)"
                                  : cellBg
                            const bd = isDraw
                                ? "rgba(254,122,122,0.6)"
                                : isWinning
                                  ? xColor
                                  : cellBorder

                            return (
                                <button
                                    key={index}
                                    onClick={() => handleCellClick(index)}
                                    disabled={!clickable}
                                    style={{
                                        width: "100%",
                                        height: "100%",
                                        minWidth: 0,
                                        minHeight: 0,
                                        padding: 0,
                                        outline: "none",
                                        backgroundColor: bg,
                                        border: `1px solid ${bd}`,
                                        borderRadius: cellRadius,
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        cursor: clickable
                                            ? "pointer"
                                            : "default",
                                        transition: "all .18s ease",
                                    }}
                                    onMouseEnter={(e) => {
                                        if (!clickable) return
                                        e.currentTarget.style.backgroundColor =
                                            cellHoverBg
                                        e.currentTarget.style.borderColor =
                                            "rgba(254,122,122,0.45)"
                                        e.currentTarget.style.transform =
                                            "scale(1.03)"
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.transform =
                                            "scale(1)"
                                        e.currentTarget.style.backgroundColor =
                                            bg
                                        e.currentTarget.style.borderColor = bd
                                    }}
                                >
                                    {cell === "X" && (
                                        <svg
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke={xColor}
                                            strokeWidth="3"
                                            strokeLinecap="round"
                                            style={{
                                                height: "55%",
                                                aspectRatio: "1 / 1",
                                                animation:
                                                    "ttt-popIn .2s cubic-bezier(.22,1,.36,1)",
                                                filter: "drop-shadow(0 0 8px rgba(254,122,122,0.35))",
                                            }}
                                        >
                                            <line
                                                x1="18"
                                                y1="6"
                                                x2="6"
                                                y2="18"
                                            />
                                            <line
                                                x1="6"
                                                y1="6"
                                                x2="18"
                                                y2="18"
                                            />
                                        </svg>
                                    )}
                                    {cell === "O" && (
                                        <svg
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke={oColor}
                                            strokeWidth="3"
                                            style={{
                                                height: "55%",
                                                aspectRatio: "1 / 1",
                                                animation:
                                                    "ttt-popIn .2s cubic-bezier(.22,1,.36,1)",
                                                filter: "drop-shadow(0 0 6px rgba(226,232,240,0.2))",
                                            }}
                                        >
                                            <circle cx="12" cy="12" r="7.5" />
                                        </svg>
                                    )}
                                </button>
                            )
                        })}
                    </div>
                </div>

                {/* فوتر */}
                <div
                    style={{
                        flexShrink: 0,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "3cqw",
                        width: "100%",
                    }}
                >
                    <div
                        style={{
                            minWidth: 0,
                            // دسکتاپ: حداکثر 20px ، روی کارت‌های کوچک‌تر نسبی کم می‌شه
                            fontSize: "clamp(11px, 7.7cqw, 20px)",
                            fontWeight: 600,
                            letterSpacing: 0,
                            color: "#FFFFFF",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            lineHeight: 1.2,
                        }}
                    >
                        {statusText}
                    </div>

                    <button
                        onClick={resetGame}
                        title="Restart Game"
                        style={{
                            width: "clamp(26px, 14cqw, 36px)",
                            height: "clamp(26px, 14cqw, 36px)",
                            flexShrink: 0,
                            padding: 0,
                            borderRadius: "50%",
                            backgroundColor: cellBg,
                            border: `1px solid ${cellBorder}`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer",
                            color: mutedTextColor,
                            transition: "all .2s ease",
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = xColor
                            e.currentTarget.style.color = xColor
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = cellBorder
                            e.currentTarget.style.color = mutedTextColor
                        }}
                    >
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            style={{ width: "42%", height: "42%" }}
                        >
                            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                            <path d="M3 3v5h5" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    )
}

TicTacToe.defaultProps = {
    cardBg: "#181B24",
    cardBorder: "rgba(255,255,255,0.04)",
    cardHoverBg: "#13151C",
    cardHoverBorder: "#2A3042",
    cellBg: "#13151C",
    cellBorder: "#2A3042",
    cellHoverBg: "#1A1E29",
    xColor: "#FE7A7A",
    oColor: "#E2E8F0",
    textColor: "#FFFFFF",
    mutedTextColor: "#8A93A6",
    borderRadius: 9, // ≈ 24px روی کارت ۲۶۰px
    paddingScale: 8, // ≈ 20px روی کارت ۲۶۰px
    boardScale: 100,
    appearEnabled: true,
    appearDuration: 1,
}

addPropertyControls(TicTacToe, {
    cardBg: { type: ControlType.Color, title: "Card BG" },
    cardBorder: { type: ControlType.Color, title: "Card Border" },
    cardHoverBg: { type: ControlType.Color, title: "Card Hover BG" },
    cardHoverBorder: { type: ControlType.Color, title: "Card Hover Border" },
    cellBg: { type: ControlType.Color, title: "Cell BG" },
    cellBorder: { type: ControlType.Color, title: "Cell Border" },
    cellHoverBg: { type: ControlType.Color, title: "Cell Hover" },
    xColor: { type: ControlType.Color, title: "Player (X)" },
    oColor: { type: ControlType.Color, title: "AI (O)" },
    textColor: { type: ControlType.Color, title: "Title Color" },
    mutedTextColor: { type: ControlType.Color, title: "Subtitle" },
    borderRadius: {
        type: ControlType.Number,
        title: "Radius",
        min: 0,
        max: 20,
        step: 0.5,
        unit: "cqw",
    },
    paddingScale: {
        type: ControlType.Number,
        title: "Padding",
        min: 2,
        max: 16,
        step: 0.5,
        unit: "cqw",
    },
    boardScale: {
        type: ControlType.Number,
        title: "Board Size",
        min: 60,
        max: 100,
        step: 1,
        unit: "%",
    },
    appearEnabled: {
        type: ControlType.Boolean,
        title: "Appear",
        enabledTitle: "On",
        disabledTitle: "Off",
    },
    appearDuration: {
        type: ControlType.Number,
        title: "Appear Duration",
        min: 0.2,
        max: 3,
        step: 0.1,
        unit: "s",
    },
})
