# components/usecase/order/place Specification

## Purpose
OrderUseCase.Place places a fan's order for their Checkout: it checks what the fan can still fix, then has OrderUseCase.Issue commit, charge and issue the Checkout's Order, and returns the Order.

```mermaid
sequenceDiagram
autonumber
participant UC as OrderUseCase.Place
participant Checkout
participant Order
participant TicketStock
participant Event
participant CardAuthorization
participant TicketSale
participant IdentityVerification
UC->>Checkout: Get
UC->>Order: Get
break Checkout missing or its Order not the fan's
  Note over UC: fail with PermissionDenied
end
break Order is Paid
  Note over UC: return the Order
end
break Checkout is neither Held nor Committed
  Note over UC: fail with FailedPrecondition
end
opt Checkout is Held
  break Checkout is not holding at the current time
    Note over UC: fail with FailedPrecondition
  end
  UC->>TicketStock: Get
  UC->>Event: IsEventPublished
  break event is not published
    Note over UC: fail with FailedPrecondition
  end
  break Order has no card authorization
    Note over UC: fail with FailedPrecondition
  end
  UC->>CardAuthorization: Get
  break card authorization not Authorized, or its amount differs
    Note over UC: fail with FailedPrecondition, or InvalidArgument for the amount
  end
  UC->>TicketSale: Get
  opt sale requires verification
    UC->>IdentityVerification: GetByUserID
  end
end
UC->>UC: Issue "one run shared by every Place for the Checkout"
Note over UC: fail with Unavailable when Issue has not ended 8 seconds after Place began to wait for it
alt Issue ends with the Order Paid
  Note over UC: return the Order
else Issue ends without a Paid Order
  Note over UC: fail with FailedPrecondition
end
```

## Requirements

### Requirement: Only the fan's own Checkout, placed while holding

Place SHALL take a Checkout, the calling fan and the current time. It SHALL read the Checkout with Checkout.Get and its Order with Order.Get, and fail with PermissionDenied, without revealing whether it exists, when the Checkout does not exist or the calling fan is not its Order's user. While the Checkout is Held, it SHALL fail with FailedPrecondition, changing nothing, when the Checkout is not holding at the current time.

#### Scenario: Someone else's checkout
- **WHEN** a fan places the order for a Checkout whose Order is another User's, whether or not it was paid
- **THEN** Place fails with PermissionDenied and returns no Order

#### Scenario: Hold lapsed before placing
- **WHEN** a fan places the order after their hold expired
- **THEN** Place fails with FailedPrecondition, nothing is charged and the card is not checked

### Requirement: A Paid or ended Checkout is not placed again

After the PermissionDenied check of Place, when the Order is Paid, Place SHALL return that Order and do nothing else. When the Checkout is neither Held nor Committed (it Expired or was Released), it SHALL fail with FailedPrecondition and change nothing.

#### Scenario: Checkout already expired
- **WHEN** a fan places the order for a Checkout that CheckoutUseCase.Expire already made Expired
- **THEN** Place fails with FailedPrecondition, Issue does not run and nothing is charged

### Requirement: A held Checkout of an unpublished event is not placed

While the Checkout that Place takes is Held, Place SHALL fail with FailedPrecondition, changing nothing, when Event.IsEventPublished reports false for the event of the Checkout's Order's TicketStock, read with TicketStock.Get, as for a 中止 (cancelled) concert.

#### Scenario: Concert cancelled during the checkout
- **WHEN** the concert is cancelled while a fan's hold lasts and the fan then places the order
- **THEN** Place fails with FailedPrecondition, the Checkout stays Held and nothing is charged

### Requirement: A held Checkout needs an Authorized card authorization

While the Checkout that Place takes is Held, Place SHALL fail with FailedPrecondition, changing nothing, when:
- the Checkout's Order has no card authorization;
- the Order's card authorization, read with CardAuthorization.Get, is not Authorized; it SHALL fail with InvalidArgument instead when the card authorization's amount differs from the Order's.

#### Scenario: Card authorization amount differs
- **WHEN** a fan places the order for their holding Checkout whose 6000 yen Order has an Authorized card authorization for 3000 yen
- **THEN** Place fails with InvalidArgument and the Checkout stays Held

### Requirement: A sale that requires verification needs an IdentityVerification

While the Checkout that Place takes is Held, Place SHALL fail, changing nothing, when the Checkout's sale, read with TicketSale.Get, requires verification and the user has no IdentityVerification (IdentityVerification.GetByUserID), failing with that error.

#### Scenario: IdentityVerification gone before placing
- **WHEN** the sale requires verification and IdentityVerification.GetByUserID fails with NotFound
- **THEN** Place fails with NotFound, nothing is charged and the Order stays Pending

### Requirement: A refused held Checkout can be placed again

A failure of a read that Place makes while the Checkout is Held SHALL be returned unchanged. In each failure of the checks Place makes while the Checkout is Held, the Checkout stays Held and its Order Pending, so the fan can fix it and place the order again. The fan learns which case applied from the failure Place returns and, once the Checkout is no longer Held, from CheckoutUseCase.Get.

#### Scenario: Card not yet authenticated
- **WHEN** the fan places the order before completing card authentication, completes it and places the order again
- **THEN** the first Place fails with FailedPrecondition and the Checkout stays Held, and the second returns the Paid Order

### Requirement: Place issues the Order once, shared by every call

Once the checks Place makes on the Checkout have passed, Place SHALL run OrderUseCase.Issue for the Checkout and return its Order. Every Place for the same Checkout SHALL share one run of Issue and get its outcome.

The card authorization of a Checkout that is never committed is given back by OrderUseCase.ReleaseCardAuthorization once the Checkout ends.

#### Scenario: Fan places the order within the hold
- **WHEN** a fan places the order for their holding Checkout whose Order for 2 tickets has an Authorized card authorization
- **THEN** the tickets are committed, the card is charged and the Order is returned Paid

#### Scenario: Double tap on the action
- **WHEN** the fan places the order twice at the same time
- **THEN** the Order is issued once, the card is charged once, and both calls return that Order

### Requirement: Place fails when Issue ends unpaid or takes too long

When the Issue that Place runs for the Checkout ends without a Paid Order, Place SHALL fail with FailedPrecondition. When Issue has not ended 8 seconds after Place began to wait for it, before the 10 seconds after which the apps give up on a call, Place SHALL fail with Unavailable while Issue goes on.

#### Scenario: Card no longer chargeable
- **WHEN** Issue ends with the Order Void because the card authorization can no longer be charged
- **THEN** Place fails with FailedPrecondition

#### Scenario: Charge still completing
- **WHEN** the payment provider cannot be reached and Issue has not ended 8 seconds after it started
- **THEN** Place fails with Unavailable, and the Order becomes Paid once the provider answers
