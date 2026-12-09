import { act } from "react";

const cart = {
    initialCount: 0,
}

const incrementCount = 'cart/incrementCount';
const decrementCount = 'cart/decrementCount';

export const incrementCountAction = () => {
    return {
        type: incrementCount,
    }
}

export const decrementCountAction = () => {
    return {
        type: decrementCount,
    }
}
export const cartReducer = (state = cart, action) =>{
    switch(action.type){
        case incrementCount:
            return {
                ...state,
                initialCount: state.initialCount + 1,
            }
        case decrementCount:
            return {
                ...state,
                initialCount: state.initialCount - 1,
            }
        default:
            return state;       
    }
}