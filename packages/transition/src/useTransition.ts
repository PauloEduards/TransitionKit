"use client";

import { useContext } from "react";
import { TransitionContext } from "./TransitionProvider";

export function useTransition(){
    const context = useContext(TransitionContext);

    if (!context) {
        throw new Error("O useTransition deve ser utilizado dentro de um TransitionProvider.");
    }

    return context;
}