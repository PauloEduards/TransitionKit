"use client";

import Link from "next/link";
import type {
    MouseEvent,
    ReactNode,
} from "react";

import { useTransition } from "./useTransition";

import type {
    TransitionOrigin,
    TransitionRequest,
} from "./transitionTypes";

import type {
    AnimationName,
    AnimationOptionsByName,
} from "./animations/animations";

type TransitionLinkBaseProps = {
    href: string;

    children: ReactNode;

    className?: string;

    onClick?: (
        event: MouseEvent<HTMLAnchorElement>
    ) => void;

    origin?: TransitionOrigin;
};

type TransitionLinkProps = {
    [TName in AnimationName]: TransitionLinkBaseProps & {
        animation: TName;
        options?: AnimationOptionsByName[TName];
    };
}[AnimationName];

export default function TransitionLink(props: TransitionLinkProps) {
    const {
        navigate,
        transitionState,
    } = useTransition();

    const handleClick = (
        event: MouseEvent<HTMLAnchorElement>
    ) => {
        event.preventDefault();

        if (transitionState !== "idle") return;

        props.onClick?.(event);

        const transition: TransitionRequest = {
            ...props,
            origin: props.origin ?? {
                x: event.clientX,
                y: event.clientY,
            },
        };

        navigate(transition);
    };

    return (
        <Link
            href={props.href}
            prefetch
            onClick={handleClick}
            className={props.className}
        >
            {props.children}
        </Link>
    );
}
