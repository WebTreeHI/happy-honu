using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class BaseHonuScript : MonoBehaviour
{
    public Rigidbody2D BaseHonuRigidBody;
    public Animator animator;
    public float SwimPower = 10;

    public GameLogicScript GameLogic;
    public bool IsAlive = true;
    float verticalMove = 0f;

    private Camera gameCamera;
    private Collider2D honuCollider;

    void Start()
    {
        gameCamera = Camera.main;
        honuCollider = GetComponent<Collider2D>();
        BaseHonuRigidBody.simulated = false;
    }

    // Update is called once per frame
    void Update()
    {
        if (!IsAlive || Time.timeScale == 0f)
            return;

        bool swimPressed = SwimPressed();
        if (!GameLogic.HasStarted)
        {
            if (!swimPressed)
                return;

            GameLogic.StartRun();
            BaseHonuRigidBody.simulated = true;
        }

        if (gameCamera != null && honuCollider != null)
        {
            Bounds bounds = honuCollider.bounds;
            if (gameCamera.WorldToViewportPoint(bounds.max).y < 0f ||
                gameCamera.WorldToViewportPoint(bounds.min).y > 1f)
            {
                EndRun();
                return;
            }
        }

        if (swimPressed)
        {
            BaseHonuRigidBody.velocity = Vector2.up * SwimPower;
            verticalMove = 1;
        }
        else if (BaseHonuRigidBody.velocity.y < 1)
        {
            verticalMove = 0;
        }
        animator.SetFloat("Speed", verticalMove);
    }

    private static bool SwimPressed()
    {
        if (Input.GetKeyDown(KeyCode.Space))
            return true;

        if (Input.touchCount == 0)
            return Input.GetMouseButtonDown(0);

        for (int index = 0; index < Input.touchCount; index++)
        {
            if (Input.GetTouch(index).phase == TouchPhase.Began)
                return true;
        }

        return false;
    }

    private void OnCollisionEnter2D(Collision2D collision)
    {
        EndRun();
    }

    private void EndRun()
    {
        if (!IsAlive)
            return;

        IsAlive = false;
        animator.SetFloat("Speed", 0f);
        GameLogic.gameOver();
    }
}
