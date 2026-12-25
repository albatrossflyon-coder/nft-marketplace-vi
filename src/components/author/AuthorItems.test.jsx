import { render } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import AuthorItems from "./AuthorItems.jsx"

const draw = (props) =>
  render(
    <MemoryRouter>
      <AuthorItems {...props} />
    </MemoryRouter>
  )

const COLLECTION = [
  {
    nftId: "nft-1",
    title: "First NFT",
    price: 1.5,
    nftImage: "https://example.com/one.jpg",
    likes: 7,
  },
  {
    nftId: "nft-2",
    title: "Second NFT",
    price: 2,
    nftImage: "https://example.com/two.jpg",
    likes: 0,
  },
]

describe("AuthorItems", () => {
  // Normal case: a real collection is drawn, one card per NFT, with its text.
  test("draws one card per NFT with its title, price, likes and links", () => {
    const { container } = draw({
      loading: false,
      nftCollection: COLLECTION,
      authorId: "author-9",
      authorImage: "https://example.com/author.jpg",
    })

    expect(container.querySelectorAll(".nft__item")).toHaveLength(2)
    expect(container).toHaveTextContent("First NFT")
    expect(container).toHaveTextContent("Second NFT")
    expect(container).toHaveTextContent("1.5 ETH")
    expect(container).toHaveTextContent("2 ETH")

    // likes are per card, so 7 and 0 both show
    const likes = [...container.querySelectorAll(".nft__item_like span")].map(
      (n) => n.textContent
    )
    expect(likes).toEqual(["7", "0"])

    // the author link and the item links point where the page expects
    const hrefs = [...container.querySelectorAll("a")].map((a) =>
      a.getAttribute("href")
    )
    expect(hrefs).toContain("/author?authorId=author-9")
    expect(hrefs).toContain("/item-details?nftId=nft-1")
    expect(hrefs).toContain("/item-details?nftId=nft-2")
  })

  // Empty case: nothing to draw, and no crash.
  test("draws no card for an empty collection", () => {
    const { container } = draw({
      loading: false,
      nftCollection: [],
      authorId: "author-9",
      authorImage: "https://example.com/author.jpg",
    })
    expect(container.querySelectorAll(".nft__item")).toHaveLength(0)
  })

  // Empty case: the props the page has before the author arrives.
  test("draws no card when the collection is undefined", () => {
    const { container } = draw({
      loading: false,
      nftCollection: undefined,
      authorId: undefined,
      authorImage: undefined,
    })
    expect(container.querySelectorAll(".nft__item")).toHaveLength(0)
  })

  // Broken input: the API answers with something that is not a list.
  test("does not crash when the collection is not an array", () => {
    expect(() =>
      draw({
        loading: false,
        nftCollection: { unexpected: true },
        authorId: "author-9",
        authorImage: "https://example.com/author.jpg",
      })
    ).not.toThrow()
  })

  // The loading branch decides on its own and wins over the collection.
  test("draws eight skeletons while loading and no NFT card", () => {
    const { container } = draw({
      loading: true,
      nftCollection: COLLECTION,
      authorId: "author-9",
      authorImage: "https://example.com/author.jpg",
    })
    expect(container.querySelectorAll(".nft__item")).toHaveLength(8)
    expect(container).not.toHaveTextContent("First NFT")
  })
})
